import 'dart:convert';
import 'dart:typed_data';

/// The JSON object packed in [data], a base64-encoded raw DEFLATE stream.
Map<String, Object?> unpack(String data) => jsonDecode(utf8.decode(inflate(base64Decode(data))))! as Map<String, Object?>;

/// Decompresses a raw DEFLATE stream (RFC 1951). dart:io has a decoder, but not on the web.
Uint8List inflate(Uint8List input) => _Inflater(input).run();

class _Huffman {
  _Huffman(List<int> lengths) : symbols = Uint16List(lengths.length) {
    for (final l in lengths) {
      counts[l]++;
    }
    counts[0] = 0;
    final offsets = Uint16List(17);
    for (var i = 1; i < 16; i++) {
      offsets[i + 1] = offsets[i] + counts[i];
    }
    for (var s = 0; s < lengths.length; s++) {
      if (lengths[s] != 0) symbols[offsets[lengths[s]]++] = s;
    }
  }

  final Uint16List counts = Uint16List(16);
  final Uint16List symbols;
}

class _Inflater {
  _Inflater(this._in);

  static const _lengthBase = [
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    13,
    15,
    17,
    19,
    23,
    27,
    31,
    35,
    43,
    51,
    59,
    67,
    83,
    99,
    115,
    131,
    163,
    195,
    227,
    258,
  ];
  static const _lengthExtra = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  static const _distBase = [
    1,
    2,
    3,
    4,
    5,
    7,
    9,
    13,
    17,
    25,
    33,
    49,
    65,
    97,
    129,
    193,
    257,
    385,
    513,
    769,
    1025,
    1537,
    2049,
    3073,
    4097,
    6145,
    8193,
    12289,
    16385,
    24577, //
  ];
  static const _distExtra = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  static const _order = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

  static final _fixedLengths = _Huffman([
    for (var i = 0; i < 288; i++)
      i < 144
          ? 8
          : i < 256
          ? 9
          : i < 280
          ? 7
          : 8,
  ]);
  static final _fixedDistances = _Huffman(List.filled(30, 5));

  final Uint8List _in;
  int _pos = 0, _buffer = 0, _count = 0;
  Uint8List _out = Uint8List(1 << 14);
  int _length = 0;

  int _bits(int n) {
    while (_count < n) {
      _buffer |= _in[_pos++] << _count;
      _count += 8;
    }
    final v = _buffer & ((1 << n) - 1);
    _buffer >>= n;
    _count -= n;
    return v;
  }

  int _symbol(_Huffman h) {
    var code = 0, first = 0, index = 0;
    for (var len = 1; len < 16; len++) {
      code |= _bits(1);
      final count = h.counts[len];
      if (code - count < first) return h.symbols[index + code - first];
      index += count;
      first = (first + count) << 1;
      code <<= 1;
    }
    throw const FormatException('Corrupt icon data');
  }

  void _reserve(int n) {
    if (_length + n <= _out.length) return;
    var size = _out.length * 2;
    while (size < _length + n) {
      size *= 2;
    }
    _out = Uint8List(size)..setRange(0, _length, _out);
  }

  Uint8List run() {
    for (var last = false; !last;) {
      last = _bits(1) == 1;
      switch (_bits(2)) {
        case 0:
          _buffer = _count = 0;
          final n = _in[_pos] | _in[_pos + 1] << 8;
          _pos += 4;
          _reserve(n);
          _out.setRange(_length, _length + n, _in, _pos);
          _length += n;
          _pos += n;
        case 1:
          _block(_fixedLengths, _fixedDistances);
        case 2:
          final literals = _bits(5) + 257, distances = _bits(5) + 1, codes = _bits(4) + 4;
          final lengths = List.filled(19, 0);
          for (var i = 0; i < codes; i++) {
            lengths[_order[i]] = _bits(3);
          }
          final h = _Huffman(lengths), all = <int>[];
          while (all.length < literals + distances) {
            final s = _symbol(h);
            if (s < 16) {
              all.add(s);
            } else {
              final value = s == 16 ? all.last : 0;
              final times = s == 16
                  ? 3 + _bits(2)
                  : s == 17
                  ? 3 + _bits(3)
                  : 11 + _bits(7);
              for (var i = 0; i < times; i++) {
                all.add(value);
              }
            }
          }
          _block(_Huffman(all.sublist(0, literals)), _Huffman(all.sublist(literals)));
        default:
          throw const FormatException('Corrupt icon data');
      }
    }
    return Uint8List.sublistView(_out, 0, _length);
  }

  void _block(_Huffman literals, _Huffman distances) {
    for (;;) {
      final s = _symbol(literals);
      if (s == 256) return;
      if (s < 256) {
        _reserve(1);
        _out[_length++] = s;
        continue;
      }
      final n = _lengthBase[s - 257] + _bits(_lengthExtra[s - 257]);
      final d = _symbol(distances);
      final back = _distBase[d] + _bits(_distExtra[d]);
      _reserve(n);
      for (var i = 0; i < n; i++, _length++) {
        _out[_length] = _out[_length - back];
      }
    }
  }
}
