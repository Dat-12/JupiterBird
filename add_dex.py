#!/usr/bin/env python3
"""Add classes.dex to the linked APK and keep stored entries aligned.

Android 11+ requires resources.arsc to be uncompressed and 4-byte aligned.
Repacking with zipfile can shift offsets, so every stored entry is padded
with the standard Android alignment extra field before it is written.
"""
import struct
import sys
import zipfile

ALIGN = 4
EXTRA_ID = 0xD935


def alignment_extra(offset, name_bytes):
    # Local header: 30 bytes + file name + extra field.
    base = offset + 30 + name_bytes
    pad = (-base) % ALIGN
    total = pad if pad >= 4 else pad + ALIGN
    payload = total - 4
    return struct.pack("<HH", EXTRA_ID, payload) + b"\x00" * payload


def build_zipinfo(original):
    info = zipfile.ZipInfo(original.filename, original.date_time)
    info.external_attr = original.external_attr
    info.internal_attr = original.internal_attr
    info.create_system = original.create_system
    info.comment = original.comment
    return info


def main():
    if len(sys.argv) != 4:
        raise SystemExit("usage: add_dex.py <base.apk> <classes.dex> <out.apk>")

    base, dex, out = sys.argv[1], sys.argv[2], sys.argv[3]

    with zipfile.ZipFile(base) as zin:
        entries = [(info, zin.read(info.filename)) for info in zin.infolist()]

    with open(dex, "rb") as f:
        dex_data = f.read()
    entries.append((zipfile.ZipInfo("classes.dex", (2026, 1, 1, 0, 0, 0)), dex_data))

    with open(out, "wb") as raw:
        with zipfile.ZipFile(raw, "w") as zout:
            for original, data in entries:
                info = build_zipinfo(original)
                stored = original.filename in ("resources.arsc", "classes.dex")
                info.compress_type = zipfile.ZIP_STORED if stored else zipfile.ZIP_DEFLATED
                if stored:
                    name_len = len(original.filename.encode("utf-8"))
                    info.extra = alignment_extra(raw.tell(), name_len)
                zout.writestr(info, data)

    # Verify the invariants the platform checks at install time.
    with open(out, "rb") as f:
        blob = f.read()
    with zipfile.ZipFile(out) as z:
        for item in z.infolist():
            if item.filename not in ("resources.arsc", "classes.dex"):
                continue
            off = item.header_offset
            fields = struct.unpack_from("<IHHHHHIIIHH", blob, off)
            name_len = fields[9]
            extra_len = fields[10]
            data_off = off + 30 + name_len + extra_len
            if item.compress_type != zipfile.ZIP_STORED:
                raise SystemExit(item.filename + " is compressed")
            if data_off % ALIGN != 0:
                raise SystemExit(item.filename + " is not 4-byte aligned")
            print("%-14s stored, data offset %d (mod 4 = %d)" %
                  (item.filename, data_off, data_off % ALIGN))

    print("wrote %s" % out)


if __name__ == "__main__":
    main()
