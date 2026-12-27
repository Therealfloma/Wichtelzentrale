"use strict";
/*
QRCode for JavaScript
Copyright (c) 2009 Kazuhiko Arase
https://www.d-project.com/
Modified for Node.js by the qrcode-terminal project and bundled locally for the browser.
The QRCode vendor source is MIT licensed.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

The surrounding qrcode-terminal project's Apache 2.0 license is provided
in QR-LICENSE.txt.

*/
var WichtelQR = (() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // QRCode/QRMode.js
  var require_QRMode = __commonJS({
    "QRCode/QRMode.js"(exports, module) {
      module.exports = {
        MODE_NUMBER: 1 << 0,
        MODE_ALPHA_NUM: 1 << 1,
        MODE_8BIT_BYTE: 1 << 2,
        MODE_KANJI: 1 << 3
      };
    }
  });

  // QRCode/QR8bitByte.js
  var require_QR8bitByte = __commonJS({
    "QRCode/QR8bitByte.js"(exports, module) {
      var QRMode = require_QRMode();
      function QR8bitByte(data) {
        this.mode = QRMode.MODE_8BIT_BYTE;
        this.data = data;
      }
      QR8bitByte.prototype = {
        getLength: function() {
          return this.data.length;
        },
        write: function(buffer) {
          for (var i = 0; i < this.data.length; i++) {
            buffer.put(this.data.charCodeAt(i), 8);
          }
        }
      };
      module.exports = QR8bitByte;
    }
  });

  // QRCode/QRMath.js
  var require_QRMath = __commonJS({
    "QRCode/QRMath.js"(exports, module) {
      var QRMath = {
        glog: function(n) {
          if (n < 1) {
            throw new Error("glog(" + n + ")");
          }
          return QRMath.LOG_TABLE[n];
        },
        gexp: function(n) {
          while (n < 0) {
            n += 255;
          }
          while (n >= 256) {
            n -= 255;
          }
          return QRMath.EXP_TABLE[n];
        },
        EXP_TABLE: new Array(256),
        LOG_TABLE: new Array(256)
      };
      for (i = 0; i < 8; i++) {
        QRMath.EXP_TABLE[i] = 1 << i;
      }
      var i;
      for (i = 8; i < 256; i++) {
        QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4] ^ QRMath.EXP_TABLE[i - 5] ^ QRMath.EXP_TABLE[i - 6] ^ QRMath.EXP_TABLE[i - 8];
      }
      var i;
      for (i = 0; i < 255; i++) {
        QRMath.LOG_TABLE[QRMath.EXP_TABLE[i]] = i;
      }
      var i;
      module.exports = QRMath;
    }
  });

  // QRCode/QRPolynomial.js
  var require_QRPolynomial = __commonJS({
    "QRCode/QRPolynomial.js"(exports, module) {
      var QRMath = require_QRMath();
      function QRPolynomial(num, shift) {
        if (num.length === void 0) {
          throw new Error(num.length + "/" + shift);
        }
        var offset = 0;
        while (offset < num.length && num[offset] === 0) {
          offset++;
        }
        this.num = new Array(num.length - offset + shift);
        for (var i = 0; i < num.length - offset; i++) {
          this.num[i] = num[i + offset];
        }
      }
      QRPolynomial.prototype = {
        get: function(index) {
          return this.num[index];
        },
        getLength: function() {
          return this.num.length;
        },
        multiply: function(e) {
          var num = new Array(this.getLength() + e.getLength() - 1);
          for (var i = 0; i < this.getLength(); i++) {
            for (var j = 0; j < e.getLength(); j++) {
              num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i)) + QRMath.glog(e.get(j)));
            }
          }
          return new QRPolynomial(num, 0);
        },
        mod: function(e) {
          if (this.getLength() - e.getLength() < 0) {
            return this;
          }
          var ratio = QRMath.glog(this.get(0)) - QRMath.glog(e.get(0));
          var num = new Array(this.getLength());
          for (var i = 0; i < this.getLength(); i++) {
            num[i] = this.get(i);
          }
          for (var x = 0; x < e.getLength(); x++) {
            num[x] ^= QRMath.gexp(QRMath.glog(e.get(x)) + ratio);
          }
          return new QRPolynomial(num, 0).mod(e);
        }
      };
      module.exports = QRPolynomial;
    }
  });

  // QRCode/QRMaskPattern.js
  var require_QRMaskPattern = __commonJS({
    "QRCode/QRMaskPattern.js"(exports, module) {
      module.exports = {
        PATTERN000: 0,
        PATTERN001: 1,
        PATTERN010: 2,
        PATTERN011: 3,
        PATTERN100: 4,
        PATTERN101: 5,
        PATTERN110: 6,
        PATTERN111: 7
      };
    }
  });

  // QRCode/QRUtil.js
  var require_QRUtil = __commonJS({
    "QRCode/QRUtil.js"(exports, module) {
      var QRMode = require_QRMode();
      var QRPolynomial = require_QRPolynomial();
      var QRMath = require_QRMath();
      var QRMaskPattern = require_QRMaskPattern();
      var QRUtil = {
        PATTERN_POSITION_TABLE: [
          [],
          [6, 18],
          [6, 22],
          [6, 26],
          [6, 30],
          [6, 34],
          [6, 22, 38],
          [6, 24, 42],
          [6, 26, 46],
          [6, 28, 50],
          [6, 30, 54],
          [6, 32, 58],
          [6, 34, 62],
          [6, 26, 46, 66],
          [6, 26, 48, 70],
          [6, 26, 50, 74],
          [6, 30, 54, 78],
          [6, 30, 56, 82],
          [6, 30, 58, 86],
          [6, 34, 62, 90],
          [6, 28, 50, 72, 94],
          [6, 26, 50, 74, 98],
          [6, 30, 54, 78, 102],
          [6, 28, 54, 80, 106],
          [6, 32, 58, 84, 110],
          [6, 30, 58, 86, 114],
          [6, 34, 62, 90, 118],
          [6, 26, 50, 74, 98, 122],
          [6, 30, 54, 78, 102, 126],
          [6, 26, 52, 78, 104, 130],
          [6, 30, 56, 82, 108, 134],
          [6, 34, 60, 86, 112, 138],
          [6, 30, 58, 86, 114, 142],
          [6, 34, 62, 90, 118, 146],
          [6, 30, 54, 78, 102, 126, 150],
          [6, 24, 50, 76, 102, 128, 154],
          [6, 28, 54, 80, 106, 132, 158],
          [6, 32, 58, 84, 110, 136, 162],
          [6, 26, 54, 82, 110, 138, 166],
          [6, 30, 58, 86, 114, 142, 170]
        ],
        G15: 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0,
        G18: 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0,
        G15_MASK: 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1,
        getBCHTypeInfo: function(data) {
          var d = data << 10;
          while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
            d ^= QRUtil.G15 << QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15);
          }
          return (data << 10 | d) ^ QRUtil.G15_MASK;
        },
        getBCHTypeNumber: function(data) {
          var d = data << 12;
          while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
            d ^= QRUtil.G18 << QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18);
          }
          return data << 12 | d;
        },
        getBCHDigit: function(data) {
          var digit = 0;
          while (data !== 0) {
            digit++;
            data >>>= 1;
          }
          return digit;
        },
        getPatternPosition: function(typeNumber) {
          return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
        },
        getMask: function(maskPattern, i, j) {
          switch (maskPattern) {
            case QRMaskPattern.PATTERN000:
              return (i + j) % 2 === 0;
            case QRMaskPattern.PATTERN001:
              return i % 2 === 0;
            case QRMaskPattern.PATTERN010:
              return j % 3 === 0;
            case QRMaskPattern.PATTERN011:
              return (i + j) % 3 === 0;
            case QRMaskPattern.PATTERN100:
              return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
            case QRMaskPattern.PATTERN101:
              return i * j % 2 + i * j % 3 === 0;
            case QRMaskPattern.PATTERN110:
              return (i * j % 2 + i * j % 3) % 2 === 0;
            case QRMaskPattern.PATTERN111:
              return (i * j % 3 + (i + j) % 2) % 2 === 0;
            default:
              throw new Error("bad maskPattern:" + maskPattern);
          }
        },
        getErrorCorrectPolynomial: function(errorCorrectLength) {
          var a = new QRPolynomial([1], 0);
          for (var i = 0; i < errorCorrectLength; i++) {
            a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0));
          }
          return a;
        },
        getLengthInBits: function(mode, type) {
          if (1 <= type && type < 10) {
            switch (mode) {
              case QRMode.MODE_NUMBER:
                return 10;
              case QRMode.MODE_ALPHA_NUM:
                return 9;
              case QRMode.MODE_8BIT_BYTE:
                return 8;
              case QRMode.MODE_KANJI:
                return 8;
              default:
                throw new Error("mode:" + mode);
            }
          } else if (type < 27) {
            switch (mode) {
              case QRMode.MODE_NUMBER:
                return 12;
              case QRMode.MODE_ALPHA_NUM:
                return 11;
              case QRMode.MODE_8BIT_BYTE:
                return 16;
              case QRMode.MODE_KANJI:
                return 10;
              default:
                throw new Error("mode:" + mode);
            }
          } else if (type < 41) {
            switch (mode) {
              case QRMode.MODE_NUMBER:
                return 14;
              case QRMode.MODE_ALPHA_NUM:
                return 13;
              case QRMode.MODE_8BIT_BYTE:
                return 16;
              case QRMode.MODE_KANJI:
                return 12;
              default:
                throw new Error("mode:" + mode);
            }
          } else {
            throw new Error("type:" + type);
          }
        },
        getLostPoint: function(qrCode) {
          var moduleCount = qrCode.getModuleCount();
          var lostPoint = 0;
          var row = 0;
          var col = 0;
          for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount; col++) {
              var sameCount = 0;
              var dark = qrCode.isDark(row, col);
              for (var r = -1; r <= 1; r++) {
                if (row + r < 0 || moduleCount <= row + r) {
                  continue;
                }
                for (var c = -1; c <= 1; c++) {
                  if (col + c < 0 || moduleCount <= col + c) {
                    continue;
                  }
                  if (r === 0 && c === 0) {
                    continue;
                  }
                  if (dark === qrCode.isDark(row + r, col + c)) {
                    sameCount++;
                  }
                }
              }
              if (sameCount > 5) {
                lostPoint += 3 + sameCount - 5;
              }
            }
          }
          for (row = 0; row < moduleCount - 1; row++) {
            for (col = 0; col < moduleCount - 1; col++) {
              var count = 0;
              if (qrCode.isDark(row, col)) count++;
              if (qrCode.isDark(row + 1, col)) count++;
              if (qrCode.isDark(row, col + 1)) count++;
              if (qrCode.isDark(row + 1, col + 1)) count++;
              if (count === 0 || count === 4) {
                lostPoint += 3;
              }
            }
          }
          for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount - 6; col++) {
              if (qrCode.isDark(row, col) && !qrCode.isDark(row, col + 1) && qrCode.isDark(row, col + 2) && qrCode.isDark(row, col + 3) && qrCode.isDark(row, col + 4) && !qrCode.isDark(row, col + 5) && qrCode.isDark(row, col + 6)) {
                lostPoint += 40;
              }
            }
          }
          for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount - 6; row++) {
              if (qrCode.isDark(row, col) && !qrCode.isDark(row + 1, col) && qrCode.isDark(row + 2, col) && qrCode.isDark(row + 3, col) && qrCode.isDark(row + 4, col) && !qrCode.isDark(row + 5, col) && qrCode.isDark(row + 6, col)) {
                lostPoint += 40;
              }
            }
          }
          var darkCount = 0;
          for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount; row++) {
              if (qrCode.isDark(row, col)) {
                darkCount++;
              }
            }
          }
          var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
          lostPoint += ratio * 10;
          return lostPoint;
        }
      };
      module.exports = QRUtil;
    }
  });

  // QRCode/QRErrorCorrectLevel.js
  var require_QRErrorCorrectLevel = __commonJS({
    "QRCode/QRErrorCorrectLevel.js"(exports, module) {
      module.exports = {
        L: 1,
        M: 0,
        Q: 3,
        H: 2
      };
    }
  });

  // QRCode/QRRSBlock.js
  var require_QRRSBlock = __commonJS({
    "QRCode/QRRSBlock.js"(exports, module) {
      var QRErrorCorrectLevel = require_QRErrorCorrectLevel();
      function QRRSBlock(totalCount, dataCount) {
        this.totalCount = totalCount;
        this.dataCount = dataCount;
      }
      QRRSBlock.RS_BLOCK_TABLE = [
        // L
        // M
        // Q
        // H
        // 1
        [1, 26, 19],
        [1, 26, 16],
        [1, 26, 13],
        [1, 26, 9],
        // 2
        [1, 44, 34],
        [1, 44, 28],
        [1, 44, 22],
        [1, 44, 16],
        // 3
        [1, 70, 55],
        [1, 70, 44],
        [2, 35, 17],
        [2, 35, 13],
        // 4		
        [1, 100, 80],
        [2, 50, 32],
        [2, 50, 24],
        [4, 25, 9],
        // 5
        [1, 134, 108],
        [2, 67, 43],
        [2, 33, 15, 2, 34, 16],
        [2, 33, 11, 2, 34, 12],
        // 6
        [2, 86, 68],
        [4, 43, 27],
        [4, 43, 19],
        [4, 43, 15],
        // 7		
        [2, 98, 78],
        [4, 49, 31],
        [2, 32, 14, 4, 33, 15],
        [4, 39, 13, 1, 40, 14],
        // 8
        [2, 121, 97],
        [2, 60, 38, 2, 61, 39],
        [4, 40, 18, 2, 41, 19],
        [4, 40, 14, 2, 41, 15],
        // 9
        [2, 146, 116],
        [3, 58, 36, 2, 59, 37],
        [4, 36, 16, 4, 37, 17],
        [4, 36, 12, 4, 37, 13],
        // 10		
        [2, 86, 68, 2, 87, 69],
        [4, 69, 43, 1, 70, 44],
        [6, 43, 19, 2, 44, 20],
        [6, 43, 15, 2, 44, 16],
        // 11
        [4, 101, 81],
        [1, 80, 50, 4, 81, 51],
        [4, 50, 22, 4, 51, 23],
        [3, 36, 12, 8, 37, 13],
        // 12
        [2, 116, 92, 2, 117, 93],
        [6, 58, 36, 2, 59, 37],
        [4, 46, 20, 6, 47, 21],
        [7, 42, 14, 4, 43, 15],
        // 13
        [4, 133, 107],
        [8, 59, 37, 1, 60, 38],
        [8, 44, 20, 4, 45, 21],
        [12, 33, 11, 4, 34, 12],
        // 14
        [3, 145, 115, 1, 146, 116],
        [4, 64, 40, 5, 65, 41],
        [11, 36, 16, 5, 37, 17],
        [11, 36, 12, 5, 37, 13],
        // 15
        [5, 109, 87, 1, 110, 88],
        [5, 65, 41, 5, 66, 42],
        [5, 54, 24, 7, 55, 25],
        [11, 36, 12],
        // 16
        [5, 122, 98, 1, 123, 99],
        [7, 73, 45, 3, 74, 46],
        [15, 43, 19, 2, 44, 20],
        [3, 45, 15, 13, 46, 16],
        // 17
        [1, 135, 107, 5, 136, 108],
        [10, 74, 46, 1, 75, 47],
        [1, 50, 22, 15, 51, 23],
        [2, 42, 14, 17, 43, 15],
        // 18
        [5, 150, 120, 1, 151, 121],
        [9, 69, 43, 4, 70, 44],
        [17, 50, 22, 1, 51, 23],
        [2, 42, 14, 19, 43, 15],
        // 19
        [3, 141, 113, 4, 142, 114],
        [3, 70, 44, 11, 71, 45],
        [17, 47, 21, 4, 48, 22],
        [9, 39, 13, 16, 40, 14],
        // 20
        [3, 135, 107, 5, 136, 108],
        [3, 67, 41, 13, 68, 42],
        [15, 54, 24, 5, 55, 25],
        [15, 43, 15, 10, 44, 16],
        // 21
        [4, 144, 116, 4, 145, 117],
        [17, 68, 42],
        [17, 50, 22, 6, 51, 23],
        [19, 46, 16, 6, 47, 17],
        // 22
        [2, 139, 111, 7, 140, 112],
        [17, 74, 46],
        [7, 54, 24, 16, 55, 25],
        [34, 37, 13],
        // 23
        [4, 151, 121, 5, 152, 122],
        [4, 75, 47, 14, 76, 48],
        [11, 54, 24, 14, 55, 25],
        [16, 45, 15, 14, 46, 16],
        // 24
        [6, 147, 117, 4, 148, 118],
        [6, 73, 45, 14, 74, 46],
        [11, 54, 24, 16, 55, 25],
        [30, 46, 16, 2, 47, 17],
        // 25
        [8, 132, 106, 4, 133, 107],
        [8, 75, 47, 13, 76, 48],
        [7, 54, 24, 22, 55, 25],
        [22, 45, 15, 13, 46, 16],
        // 26
        [10, 142, 114, 2, 143, 115],
        [19, 74, 46, 4, 75, 47],
        [28, 50, 22, 6, 51, 23],
        [33, 46, 16, 4, 47, 17],
        // 27
        [8, 152, 122, 4, 153, 123],
        [22, 73, 45, 3, 74, 46],
        [8, 53, 23, 26, 54, 24],
        [12, 45, 15, 28, 46, 16],
        // 28
        [3, 147, 117, 10, 148, 118],
        [3, 73, 45, 23, 74, 46],
        [4, 54, 24, 31, 55, 25],
        [11, 45, 15, 31, 46, 16],
        // 29
        [7, 146, 116, 7, 147, 117],
        [21, 73, 45, 7, 74, 46],
        [1, 53, 23, 37, 54, 24],
        [19, 45, 15, 26, 46, 16],
        // 30
        [5, 145, 115, 10, 146, 116],
        [19, 75, 47, 10, 76, 48],
        [15, 54, 24, 25, 55, 25],
        [23, 45, 15, 25, 46, 16],
        // 31
        [13, 145, 115, 3, 146, 116],
        [2, 74, 46, 29, 75, 47],
        [42, 54, 24, 1, 55, 25],
        [23, 45, 15, 28, 46, 16],
        // 32
        [17, 145, 115],
        [10, 74, 46, 23, 75, 47],
        [10, 54, 24, 35, 55, 25],
        [19, 45, 15, 35, 46, 16],
        // 33
        [17, 145, 115, 1, 146, 116],
        [14, 74, 46, 21, 75, 47],
        [29, 54, 24, 19, 55, 25],
        [11, 45, 15, 46, 46, 16],
        // 34
        [13, 145, 115, 6, 146, 116],
        [14, 74, 46, 23, 75, 47],
        [44, 54, 24, 7, 55, 25],
        [59, 46, 16, 1, 47, 17],
        // 35
        [12, 151, 121, 7, 152, 122],
        [12, 75, 47, 26, 76, 48],
        [39, 54, 24, 14, 55, 25],
        [22, 45, 15, 41, 46, 16],
        // 36
        [6, 151, 121, 14, 152, 122],
        [6, 75, 47, 34, 76, 48],
        [46, 54, 24, 10, 55, 25],
        [2, 45, 15, 64, 46, 16],
        // 37
        [17, 152, 122, 4, 153, 123],
        [29, 74, 46, 14, 75, 47],
        [49, 54, 24, 10, 55, 25],
        [24, 45, 15, 46, 46, 16],
        // 38
        [4, 152, 122, 18, 153, 123],
        [13, 74, 46, 32, 75, 47],
        [48, 54, 24, 14, 55, 25],
        [42, 45, 15, 32, 46, 16],
        // 39
        [20, 147, 117, 4, 148, 118],
        [40, 75, 47, 7, 76, 48],
        [43, 54, 24, 22, 55, 25],
        [10, 45, 15, 67, 46, 16],
        // 40
        [19, 148, 118, 6, 149, 119],
        [18, 75, 47, 31, 76, 48],
        [34, 54, 24, 34, 55, 25],
        [20, 45, 15, 61, 46, 16]
      ];
      QRRSBlock.getRSBlocks = function(typeNumber, errorCorrectLevel) {
        var rsBlock = QRRSBlock.getRsBlockTable(typeNumber, errorCorrectLevel);
        if (rsBlock === void 0) {
          throw new Error("bad rs block @ typeNumber:" + typeNumber + "/errorCorrectLevel:" + errorCorrectLevel);
        }
        var length = rsBlock.length / 3;
        var list = [];
        for (var i = 0; i < length; i++) {
          var count = rsBlock[i * 3 + 0];
          var totalCount = rsBlock[i * 3 + 1];
          var dataCount = rsBlock[i * 3 + 2];
          for (var j = 0; j < count; j++) {
            list.push(new QRRSBlock(totalCount, dataCount));
          }
        }
        return list;
      };
      QRRSBlock.getRsBlockTable = function(typeNumber, errorCorrectLevel) {
        switch (errorCorrectLevel) {
          case QRErrorCorrectLevel.L:
            return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
          case QRErrorCorrectLevel.M:
            return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
          case QRErrorCorrectLevel.Q:
            return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
          case QRErrorCorrectLevel.H:
            return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
          default:
            return void 0;
        }
      };
      module.exports = QRRSBlock;
    }
  });

  // QRCode/QRBitBuffer.js
  var require_QRBitBuffer = __commonJS({
    "QRCode/QRBitBuffer.js"(exports, module) {
      function QRBitBuffer() {
        this.buffer = [];
        this.length = 0;
      }
      QRBitBuffer.prototype = {
        get: function(index) {
          var bufIndex = Math.floor(index / 8);
          return (this.buffer[bufIndex] >>> 7 - index % 8 & 1) == 1;
        },
        put: function(num, length) {
          for (var i = 0; i < length; i++) {
            this.putBit((num >>> length - i - 1 & 1) == 1);
          }
        },
        getLengthInBits: function() {
          return this.length;
        },
        putBit: function(bit) {
          var bufIndex = Math.floor(this.length / 8);
          if (this.buffer.length <= bufIndex) {
            this.buffer.push(0);
          }
          if (bit) {
            this.buffer[bufIndex] |= 128 >>> this.length % 8;
          }
          this.length++;
        }
      };
      module.exports = QRBitBuffer;
    }
  });

  // QRCode/index.js
  var require_index = __commonJS({
    "QRCode/index.js"(exports, module) {
      var QR8bitByte = require_QR8bitByte();
      var QRUtil = require_QRUtil();
      var QRPolynomial = require_QRPolynomial();
      var QRRSBlock = require_QRRSBlock();
      var QRBitBuffer = require_QRBitBuffer();
      function QRCode(typeNumber, errorCorrectLevel) {
        this.typeNumber = typeNumber;
        this.errorCorrectLevel = errorCorrectLevel;
        this.modules = null;
        this.moduleCount = 0;
        this.dataCache = null;
        this.dataList = [];
      }
      QRCode.prototype = {
        addData: function(data) {
          var newData = new QR8bitByte(data);
          this.dataList.push(newData);
          this.dataCache = null;
        },
        isDark: function(row, col) {
          if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
            throw new Error(row + "," + col);
          }
          return this.modules[row][col];
        },
        getModuleCount: function() {
          return this.moduleCount;
        },
        make: function() {
          if (this.typeNumber < 1) {
            var typeNumber = 1;
            for (typeNumber = 1; typeNumber < 40; typeNumber++) {
              var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, this.errorCorrectLevel);
              var buffer = new QRBitBuffer();
              var totalDataCount = 0;
              for (var i = 0; i < rsBlocks.length; i++) {
                totalDataCount += rsBlocks[i].dataCount;
              }
              for (var x = 0; x < this.dataList.length; x++) {
                var data = this.dataList[x];
                buffer.put(data.mode, 4);
                buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber));
                data.write(buffer);
              }
              if (buffer.getLengthInBits() <= totalDataCount * 8)
                break;
            }
            this.typeNumber = typeNumber;
          }
          this.makeImpl(false, this.getBestMaskPattern());
        },
        makeImpl: function(test, maskPattern) {
          this.moduleCount = this.typeNumber * 4 + 17;
          this.modules = new Array(this.moduleCount);
          for (var row = 0; row < this.moduleCount; row++) {
            this.modules[row] = new Array(this.moduleCount);
            for (var col = 0; col < this.moduleCount; col++) {
              this.modules[row][col] = null;
            }
          }
          this.setupPositionProbePattern(0, 0);
          this.setupPositionProbePattern(this.moduleCount - 7, 0);
          this.setupPositionProbePattern(0, this.moduleCount - 7);
          this.setupPositionAdjustPattern();
          this.setupTimingPattern();
          this.setupTypeInfo(test, maskPattern);
          if (this.typeNumber >= 7) {
            this.setupTypeNumber(test);
          }
          if (this.dataCache === null) {
            this.dataCache = QRCode.createData(this.typeNumber, this.errorCorrectLevel, this.dataList);
          }
          this.mapData(this.dataCache, maskPattern);
        },
        setupPositionProbePattern: function(row, col) {
          for (var r = -1; r <= 7; r++) {
            if (row + r <= -1 || this.moduleCount <= row + r) continue;
            for (var c = -1; c <= 7; c++) {
              if (col + c <= -1 || this.moduleCount <= col + c) continue;
              if (0 <= r && r <= 6 && (c === 0 || c === 6) || 0 <= c && c <= 6 && (r === 0 || r === 6) || 2 <= r && r <= 4 && 2 <= c && c <= 4) {
                this.modules[row + r][col + c] = true;
              } else {
                this.modules[row + r][col + c] = false;
              }
            }
          }
        },
        getBestMaskPattern: function() {
          var minLostPoint = 0;
          var pattern = 0;
          for (var i = 0; i < 8; i++) {
            this.makeImpl(true, i);
            var lostPoint = QRUtil.getLostPoint(this);
            if (i === 0 || minLostPoint > lostPoint) {
              minLostPoint = lostPoint;
              pattern = i;
            }
          }
          return pattern;
        },
        createMovieClip: function(target_mc, instance_name, depth) {
          var qr_mc = target_mc.createEmptyMovieClip(instance_name, depth);
          var cs = 1;
          this.make();
          for (var row = 0; row < this.modules.length; row++) {
            var y = row * cs;
            for (var col = 0; col < this.modules[row].length; col++) {
              var x = col * cs;
              var dark = this.modules[row][col];
              if (dark) {
                qr_mc.beginFill(0, 100);
                qr_mc.moveTo(x, y);
                qr_mc.lineTo(x + cs, y);
                qr_mc.lineTo(x + cs, y + cs);
                qr_mc.lineTo(x, y + cs);
                qr_mc.endFill();
              }
            }
          }
          return qr_mc;
        },
        setupTimingPattern: function() {
          for (var r = 8; r < this.moduleCount - 8; r++) {
            if (this.modules[r][6] !== null) {
              continue;
            }
            this.modules[r][6] = r % 2 === 0;
          }
          for (var c = 8; c < this.moduleCount - 8; c++) {
            if (this.modules[6][c] !== null) {
              continue;
            }
            this.modules[6][c] = c % 2 === 0;
          }
        },
        setupPositionAdjustPattern: function() {
          var pos = QRUtil.getPatternPosition(this.typeNumber);
          for (var i = 0; i < pos.length; i++) {
            for (var j = 0; j < pos.length; j++) {
              var row = pos[i];
              var col = pos[j];
              if (this.modules[row][col] !== null) {
                continue;
              }
              for (var r = -2; r <= 2; r++) {
                for (var c = -2; c <= 2; c++) {
                  if (Math.abs(r) === 2 || Math.abs(c) === 2 || r === 0 && c === 0) {
                    this.modules[row + r][col + c] = true;
                  } else {
                    this.modules[row + r][col + c] = false;
                  }
                }
              }
            }
          }
        },
        setupTypeNumber: function(test) {
          var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
          var mod;
          for (var i = 0; i < 18; i++) {
            mod = !test && (bits >> i & 1) === 1;
            this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
          }
          for (var x = 0; x < 18; x++) {
            mod = !test && (bits >> x & 1) === 1;
            this.modules[x % 3 + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
          }
        },
        setupTypeInfo: function(test, maskPattern) {
          var data = this.errorCorrectLevel << 3 | maskPattern;
          var bits = QRUtil.getBCHTypeInfo(data);
          var mod;
          for (var v = 0; v < 15; v++) {
            mod = !test && (bits >> v & 1) === 1;
            if (v < 6) {
              this.modules[v][8] = mod;
            } else if (v < 8) {
              this.modules[v + 1][8] = mod;
            } else {
              this.modules[this.moduleCount - 15 + v][8] = mod;
            }
          }
          for (var h = 0; h < 15; h++) {
            mod = !test && (bits >> h & 1) === 1;
            if (h < 8) {
              this.modules[8][this.moduleCount - h - 1] = mod;
            } else if (h < 9) {
              this.modules[8][15 - h - 1 + 1] = mod;
            } else {
              this.modules[8][15 - h - 1] = mod;
            }
          }
          this.modules[this.moduleCount - 8][8] = !test;
        },
        mapData: function(data, maskPattern) {
          var inc = -1;
          var row = this.moduleCount - 1;
          var bitIndex = 7;
          var byteIndex = 0;
          for (var col = this.moduleCount - 1; col > 0; col -= 2) {
            if (col === 6) col--;
            while (true) {
              for (var c = 0; c < 2; c++) {
                if (this.modules[row][col - c] === null) {
                  var dark = false;
                  if (byteIndex < data.length) {
                    dark = (data[byteIndex] >>> bitIndex & 1) === 1;
                  }
                  var mask = QRUtil.getMask(maskPattern, row, col - c);
                  if (mask) {
                    dark = !dark;
                  }
                  this.modules[row][col - c] = dark;
                  bitIndex--;
                  if (bitIndex === -1) {
                    byteIndex++;
                    bitIndex = 7;
                  }
                }
              }
              row += inc;
              if (row < 0 || this.moduleCount <= row) {
                row -= inc;
                inc = -inc;
                break;
              }
            }
          }
        }
      };
      QRCode.PAD0 = 236;
      QRCode.PAD1 = 17;
      QRCode.createData = function(typeNumber, errorCorrectLevel, dataList) {
        var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
        var buffer = new QRBitBuffer();
        for (var i = 0; i < dataList.length; i++) {
          var data = dataList[i];
          buffer.put(data.mode, 4);
          buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber));
          data.write(buffer);
        }
        var totalDataCount = 0;
        for (var x = 0; x < rsBlocks.length; x++) {
          totalDataCount += rsBlocks[x].dataCount;
        }
        if (buffer.getLengthInBits() > totalDataCount * 8) {
          throw new Error("code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")");
        }
        if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
          buffer.put(0, 4);
        }
        while (buffer.getLengthInBits() % 8 !== 0) {
          buffer.putBit(false);
        }
        while (true) {
          if (buffer.getLengthInBits() >= totalDataCount * 8) {
            break;
          }
          buffer.put(QRCode.PAD0, 8);
          if (buffer.getLengthInBits() >= totalDataCount * 8) {
            break;
          }
          buffer.put(QRCode.PAD1, 8);
        }
        return QRCode.createBytes(buffer, rsBlocks);
      };
      QRCode.createBytes = function(buffer, rsBlocks) {
        var offset = 0;
        var maxDcCount = 0;
        var maxEcCount = 0;
        var dcdata = new Array(rsBlocks.length);
        var ecdata = new Array(rsBlocks.length);
        for (var r = 0; r < rsBlocks.length; r++) {
          var dcCount = rsBlocks[r].dataCount;
          var ecCount = rsBlocks[r].totalCount - dcCount;
          maxDcCount = Math.max(maxDcCount, dcCount);
          maxEcCount = Math.max(maxEcCount, ecCount);
          dcdata[r] = new Array(dcCount);
          for (var i = 0; i < dcdata[r].length; i++) {
            dcdata[r][i] = 255 & buffer.buffer[i + offset];
          }
          offset += dcCount;
          var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
          var rawPoly = new QRPolynomial(dcdata[r], rsPoly.getLength() - 1);
          var modPoly = rawPoly.mod(rsPoly);
          ecdata[r] = new Array(rsPoly.getLength() - 1);
          for (var x = 0; x < ecdata[r].length; x++) {
            var modIndex = x + modPoly.getLength() - ecdata[r].length;
            ecdata[r][x] = modIndex >= 0 ? modPoly.get(modIndex) : 0;
          }
        }
        var totalCodeCount = 0;
        for (var y = 0; y < rsBlocks.length; y++) {
          totalCodeCount += rsBlocks[y].totalCount;
        }
        var data = new Array(totalCodeCount);
        var index = 0;
        for (var z = 0; z < maxDcCount; z++) {
          for (var s = 0; s < rsBlocks.length; s++) {
            if (z < dcdata[s].length) {
              data[index++] = dcdata[s][z];
            }
          }
        }
        for (var xx = 0; xx < maxEcCount; xx++) {
          for (var t = 0; t < rsBlocks.length; t++) {
            if (xx < ecdata[t].length) {
              data[index++] = ecdata[t][xx];
            }
          }
        }
        return data;
      };
      module.exports = QRCode;
    }
  });
  return require_index();
})();

const $=s=>document.querySelector(s),app=$("#app");
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const today=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const fmt=s=>new Intl.DateTimeFormat("de-DE",{dateStyle:"long",timeZone:"UTC"}).format(new Date(s+"T12:00:00Z"));
const EVENT="2027-12-26",BUDGET=20;
const pub=window.WICHTEL_AKTEN??{version:1,public:[],families:{}};
const qrHomeFallback={title:"Die geheime Wichtelagentur",intro:"Willkommen im Hauptquartier! Hier beginnt euer gemeinsames Wichteljahr 2027.",note:""};
const ensureHome=h=>typeof publicHome==="function"?publicHome(h):{title:String(h?.title||qrHomeFallback.title).slice(0,100),intro:String(h?.intro||qrHomeFallback.intro).slice(0,800),note:String(h?.note||"").slice(0,1500)};
const homeContent=ensureHome(pub.home);
const base=()=>location.href.split("#")[0].split("?")[0];
const days=()=>Math.max(0,Math.round((Date.parse(EVENT)-Date.parse(today()))/86400000));
let vault=null,vaultKey=null,vaultSalt=null,page="home",tab="families",selected=null,chapterId=null,err="",busy=false,routeEpoch=0;
let familyToken="",familyData=null,letterToken="",letterData=null,letterKind="",revealed=false,linkInput="",finalRevealed=new Set();
const val=id=>$("#"+id).value;
const getFamily=id=>vault.families.find(f=>f.id===id);
const getMember=id=>vault.members.find(m=>m.id===id);
const groupName=id=>id==="public"?"Öffentlich – alle":getFamily(id)?.label||"Entfernte Familie";
const fLink=f=>base()+"#akte="+f.id+"."+f.key;
const mLink=m=>base()+"#brief="+m.token;
const gLink=m=>base()+"#auftrag="+vault.draw.tokens[m.id];
function b(action,label,cls="",id=""){return '<button type="button" class="'+cls+'" data-action="'+action+'"'+(id?' data-id="'+esc(id)+'"':"")+'>'+label+'</button>'}
function field(id,label,value="",type="text",attrs=""){return '<label for="'+id+'">'+label+'</label><input id="'+id+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'>'}
function area(id,label,value="",rows=5){return '<label for="'+id+'">'+label+'</label><textarea id="'+id+'" rows="'+rows+'">'+esc(value)+'</textarea>'}
function opt(value,label,selectedValue){return '<option value="'+esc(value)+'"'+(value===selectedValue?' selected':'')+'>'+esc(label)+'</option>'}
function choose(id,label,opts){return '<label for="'+id+'">'+label+'</label><select id="'+id+'">'+opts+'</select>'}
function error(msg){err=msg;const n=$("#error");if(n){n.textContent=msg;n.hidden=false}else toast(msg)}
function errorBox(){return '<div class="status error" id="error" role="alert"'+(err?'':' hidden')+'>'+esc(err)+'</div>'}
function toast(msg){const n=$("#toast");n.textContent=msg;clearTimeout(n.timer);n.timer=setTimeout(()=>n.textContent="",4500)}
function lock(){vault=null;vaultKey=null;vaultSalt=null;selected=null;chapterId=null;finalRevealed.clear();err=""}
async function persist(v){v=normalizeVault(v);const packet={schema:1,kdf:"PBKDF2-SHA256",iterations,salt:b64(vaultSalt),...await encrypt(vaultKey,v)};localStorage.setItem(STORE,JSON.stringify(packet));vault=v}
function download(name,data,type="application/json"){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
async function copy(s){try{await navigator.clipboard.writeText(s);toast("Kopiert.")}catch{const box=document.createElement("textarea");box.value=s;box.setAttribute("aria-label","Text zum Kopieren");document.body.appendChild(box);box.select();try{if(!document.execCommand("copy"))throw Error();toast("Kopiert.");box.remove()}catch{toast("Bitte den markierten Text manuell kopieren.");box.addEventListener("blur",()=>box.remove(),{once:true})}}}
function makeQR(link){
 // Encode locally, without an external script or image request.
 const qr=new WichtelQR(-1,1);qr.addData(link);qr.make();return qr;
}
function qrImage(link){
 const q=makeQR(link),n=q.getModuleCount(),pad=4,size=n+2*pad;
 let bars="";
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))bars+="M"+(x+pad)+" "+(y+pad)+"h1v1h-1z";
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+size+' '+size+'" width="480" height="480" shape-rendering="crispEdges"><rect width="'+size+'" height="'+size+'" fill="#fff"/><path d="'+bars+'" fill="#000"/></svg>';
 return "data:image/svg+xml;base64,"+btoa(svg);
}
function drawQR(canvas,link){
 const qr=makeQR(link),n=qr.getModuleCount(),pad=4,scale=8;
 canvas.width=canvas.height=(n+2*pad)*scale;
 const ctx=canvas.getContext("2d");if(!ctx)throw Error("PNG nicht möglich");
 ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#000";
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))ctx.fillRect((x+pad)*scale,(y+pad)*scale,scale,scale);
}
function renderQR(){
 const img=$("#qr"),s=selectedInvite();if(!img||!s)return;
 try{img.src=qrImage(s.link);img.hidden=false}
 catch(e){img.hidden=true;error("Der QR-Code konnte nicht erstellt werden. Du kannst weiterhin den persönlichen Link verwenden.")}
}
function go(next){if(page==="admin"&&next!=="admin")lock();const hash=next==="case"&&familyToken?"akte="+familyToken:next==="identity"&&letterToken?(letterKind==="gift"?"auftrag=":"brief=")+letterToken:next;location.hash=hash;route()}
function dateCard(c,i){
 return '<details class="paper wichtel-letter" name="wichtelpost-archiv"'+(i===0?' open':'')+'><summary><strong>'+esc(c.title)+'</strong> <small> · '+esc(fmt(c.date))+'</small></summary><div class="riddle"><div class="eyebrow">✦ Wichtelpost</div><p class="pre">'+esc(c.body)+'</p><p class="signature">'+esc(c.sender)+'</p>'+(c.clue?'<div class="riddle"><h3>Freiwilliges Rätsel</h3><p>'+esc(c.clue)+'</p>'+(c.answer?'<details><summary>Lösung ansehen</summary><p>'+esc(c.answer)+'</p></details>':'')+'</div>':'')+'</div></details>';
}
function newestChapters(chapters){return chapters.filter(c=>c.date<=today()).reverse().sort((a,b)=>b.date.localeCompare(a.date));}
function postArchive(chapters){return '<div class="rows" aria-label="Wichtelpost-Archiv">'+chapters.map(dateCard).join("")+'</div>'}
function home(){return '<section class="hero"><div class="hero-content"><div class="eyebrow">Nordpol · Wichteljahr 2027</div><h1>'+esc(homeContent.title)+'</h1><p>'+esc(homeContent.intro)+'</p><div class="actions"><button data-nav="case">Geheime Fallakte öffnen</button><button class="secondary" data-nav="story">Wichtelpost lesen</button></div></div><div class="timer"><span>Noch</span><strong>'+days()+'</strong><span>Tage bis zum Wichteln</span></div></section><div class="section-head"><h2>Dein Hauptquartier</h2></div><div class="tiles"><button class="tile" data-nav="case"><span class="tile-icon">✦</span><h3>Meine Fallakte</h3><p>Betritt mit deinem Familienausweis den vertraulichen Ermittlungsbereich.</p><small>Zum Geheimarchiv</small></button><button class="tile" data-nav="identity"><span class="tile-icon">✉</span><h3>Mein Wichtelbrief</h3><p>Enthülle deine geheime Wichtelidentität oder öffne deinen Weihnachtsauftrag.</p><small>Persönlicher Zugang</small></button><button class="tile" data-nav="story"><span class="tile-icon">❄</span><h3>Wichtelpost</h3><p>Nachrichten aus dem Hauptquartier. Alle Missionen sind freiwillig.</p><small>Neuigkeiten lesen</small></button></div>'+(homeContent.note?'<section class="paper note"><div class="eyebrow">Mitteilung der Agentur</div><p class="pre">'+esc(homeContent.note)+'</p><p class="signature">Der Wichtelmeister</p></section>':'')+'<div class="section-head"><h2>Das Wichteljahr</h2></div><div class="milestones"><div class="milestone"><small>Januar</small><h3>Aufnahme</h3></div><div class="milestone"><small>Im Laufe des Jahres</small><h3>Wichtelpost</h3></div><div class="milestone"><small>November</small><h3>Weihnachtsauftrag</h3></div><div class="milestone"><small>26. Dezember</small><h3>Die Auflösung</h3></div></div>'}
function publicStories(){const chapters=newestChapters(pub.public||[]);return '<div class="section-head"><div class="eyebrow">Hauptquartier</div><h1>Wichtelpost</h1><p>Allgemeine Nachrichten für die gesamte Agentur. Klicke auf eine Überschrift, um einen Brief zu öffnen.</p></div>'+(chapters.length?postArchive(chapters):'<section class="panel"><h2>Die Agentur macht sich bereit.</h2><p>Hier erscheinen neue öffentliche Mitteilungen, sobald der Wichtelmeister sie freigibt.</p></section>')}
function gate(kind){const family=kind==="family";return '<section class="gate"><div class="panel"><div class="eyebrow">Persönlich & vertraulich</div><h2>'+(family?"Dein Familienausweis":"Dein Wichtelbrief")+'</h2><p>Scanne den persönlichen QR-Code oder füge deinen geheimen Einladungslink ein.</p><form id="open-link">'+field("access-link","Persönlicher Link",linkInput,"text","required autocomplete=off")+'<button>Geheimnis öffnen</button></form>'+errorBox()+'<p class="small">Keine Registrierung notwendig. Halte den Link geheim.</p></div></section>'}
function casePage(){if(!familyData)return gate("family");const chapters=newestChapters(familyData.chapters);return '<div class="section-head admin-head"><div><div class="eyebrow">Vertrauliche Familienakte · Wichteljahr 2027</div><h1>'+esc(familyData.caseName)+'</h1><p>Deine geheime Ermittlungsgruppe – alle Aufgaben sind freiwillig. Klicke auf eine Überschrift, um einen Brief zu öffnen.</p></div>'+b("close-case","Akte schließen","secondary")+'</div>'+(chapters.length?postArchive(chapters):'<section class="panel"><h2>Der Fall wird vorbereitet.</h2><p>Dein Zugang ist gültig. Schau wieder vorbei, sobald eine neue Nachricht angekündigt wird.</p></section>')+'<div class="article-note">Bewahre deinen persönlichen Familien-QR-Code oder ein Lesezeichen auf. Der Zugang bleibt für neue Kapitel gleich.</div>'}
function identityPage(){if(!letterData)return gate("individual");const gift=letterKind==="gift";return '<section class="identity"><div class="section-head"><div class="eyebrow">Persönlich & vertraulich</div><h2>'+(gift?"Geheimer Weihnachtsauftrag":"Dein geheimer Wichtelbrief")+'</h2></div><div class="paper"><div class="seal">❄</div>'+(revealed?(gift?'<div class="eyebrow">Geheimer Weihnachtsauftrag</div><h2>'+esc(letterData.alias)+'</h2><p>Du beschenkst:</p><h1>'+esc(letterData.recipient)+'</h1><p><strong>Geschenkwert: 20 €</strong><br>Übergabe am 26. Dezember 2027</p><p>Beschrifte dein Geschenk nur mit dem Namen der beschenkten Person. Verrate nicht, von wem es kommt!</p>':'<div class="eyebrow">Deine geheime Identität lautet</div><h1>'+esc(letterData.alias)+'</h1><p>Du bist Teil der Wichtelagentur! Bewahre deine Identität bis zum großen Finale.</p>')+'<p class="signature">Der Wichtelmeister</p>'+b("seal","Brief wieder versiegeln"):'<div class="eyebrow">Nur für dich</div><h1>Streng geheim</h1><p>Ein vertraulicher Auftrag wartet auf dich.</p>'+b("unseal","Siegel öffnen"))+'</div><p class="small muted">Teile deinen persönlichen Link nicht mit anderen.</p>'+b("close-letter","Brief schließen","secondary")+'</section>'}
function adminGate(){return '<section class="gate"><div class="panel"><div class="eyebrow">Nur für den Wichtelmeister</div><h1>'+(available()?"Tresor öffnen":"Persönlichen Tresor einrichten")+'</h1><p>Alle Namen, Schlüssel, Zuordnungen und privaten Entwürfe bleiben verschlüsselt auf diesem Gerät.</p><form id="unlock">'+field("password",available()?"Dein Passwort":"Neues Passwort (mindestens 12 Zeichen)","","password",available()?"required autocomplete=current-password":"required minlength=12 autocomplete=new-password")+(available()?"":field("confirm-password","Passwort wiederholen","","password","required minlength=12 autocomplete=new-password"))+'<button>'+(available()?"Tresor öffnen":"Tresor erstellen")+'</button></form>'+errorBox()+'<p class="small">Passwort sicher aufbewahren. Es kann nicht zurückgesetzt werden.</p><hr><h3>Sicherung wiederherstellen</h3><form id="restore"><label for="backup-file">Verschlüsselte Sicherungsdatei</label><input id="backup-file" type="file" accept=".json,application/json" required>'+field("backup-password","Passwort der Sicherung","","password","required")+'<button class="secondary">Sicherung öffnen</button></form></div></section>'}
const tabs=[["homepage","Startseite"],["families","Familien"],["members","Wichtel"],["stories","Geschichten"],["draw","Auslosung"],["finale","Finale"],["publish","Veröffentlichen"]];
function adminPage(){if(!cryptoOK())return '<section class="panel gate"><h2>Sicherer Zugriff erforderlich</h2><p>Öffne die Seite über HTTPS oder lokal über localhost.</p></section>';if(!vault)return adminGate();return '<div class="section-head admin-head"><div><div class="eyebrow">Vertrauliche Wichtelmeisterzentrale</div><h1>Deine Zentrale</h1><p>'+vault.families.length+' Familien · '+vault.members.length+' Wichtel · '+vault.chapters.length+' Briefe</p></div>'+b("lock","Tresor schließen","secondary")+'</div>'+errorBox()+'<div class="admin-tabs" aria-label="Verwaltungsbereiche">'+tabs.map(([id,label])=>b("tab",label,tab===id?"active":"",id)).join("")+'</div>'+({homepage:homepageAdmin,families:familyAdmin,members:memberAdmin,stories:storyAdmin,draw:drawAdmin,finale:finaleAdmin,publish:publishAdmin}[tab]||familyAdmin)()}
function homepageAdmin(){const h=ensureHome(vault.home);return '<div class="two"><section class="panel"><h2>Startseite gestalten</h2><p>Du legst selbst fest, wie die Wichtelgeschichte beginnt und sich entwickelt. Der Text ist nach dem Export öffentlich.</p><form id="home-form">'+field("home-title","Überschrift",h.title,"text","required maxlength=100")+area("home-intro","Begrüßung und Einleitung",h.intro,5)+area("home-note","Öffentliche Mitteilung (optional)",h.note,5)+'<button>Startseite speichern</button></form><p class="small">Nach dem Speichern eine neue akten.js im Bereich Veröffentlichen erzeugen. Keine geheimen Hinweise, Familiennamen oder privaten Fotos hier eintragen.</p></section><section class="panel"><div class="eyebrow">Entwurf / lokal</div><h2>'+esc(h.title)+'</h2><p class="pre">'+esc(h.intro)+'</p>'+(h.note?'<div class="paper"><p class="pre">'+esc(h.note)+'</p></div>':"")+'</section></div>'}
function selectedInvite(){if(!selected||!vault)return null;const [kind,id]=selected.split(":");if(kind==="family"){const f=getFamily(id);return f?{label:f.label,title:"Geheimer Familienausweis",link:fLink(f),text:"Scanne deinen Familienausweis. Nur deine Familie darf die geheime Fallakte öffnen."}:null}const m=getMember(id);if(!m)return null;if(kind==="gift"&&vault.draw?.tokens?.[id])return {label:m.name,title:"Geheimer Weihnachtsauftrag",link:gLink(m),text:"Scanne den Code, um deine geheime Geschenkemission zu öffnen."};if(kind==="member")return {label:m.name,title:"Geheimer Wichtelbrief",link:mLink(m),text:"Scanne den Code und enthülle deine geheime Wichtelidentität."};return null}
function invitationPanel(){const s=selectedInvite();return '<section class="panel"><h2>Persönlicher QR-Ausweis</h2>'+(s?'<div class="paper"><div class="eyebrow">Für '+esc(s.label)+'</div><h3>'+esc(s.title)+'</h3><p>'+esc(s.text)+'</p></div><div class="qr-area"><div class="qr-wrap"><img id="qr" width="216" height="216" alt="Persönlicher QR-Code" hidden></div></div><p class="small"><a class="tag" href="'+esc(s.link)+'" target="_blank" rel="noopener noreferrer">Persönlichen Link öffnen</a></p><div class="actions">'+b("copy-link","Link kopieren")+b("print","Ausweis drucken","secondary")+b("download-qr","QR speichern","secondary")+'</div><p class="small">Erzeuge und verteile Ausweise erst auf deiner endgültigen GitHub-Adresse. Familienakten funktionieren erst, nachdem du die erste verschlüsselte Datei veröffentlicht hast.</p>':'<p>Wähle einen Eintrag aus, um den persönlichen Link und QR-Code anzuzeigen.</p>')+'</section>'}
function familyAdmin(){return '<div class="two"><section class="panel"><h2>Ermittlungsfamilien</h2><p>Jede Familie bekommt einen dauerhaft gültigen QR-Ausweis, keine Passworteingabe.</p><form id="add-family">'+field("family-label","Interner Familienname","","text","required maxlength=100 autocomplete=off")+field("case-name","Geheimer Name der Fallakte","","text","required maxlength=100")+'<button>Familie hinzufügen</button></form><hr>'+(vault.families.length?vault.families.map(f=>'<div class="inline-row"><div><h3>'+esc(f.label)+'</h3><small>'+esc(f.caseName)+' · '+vault.members.filter(m=>m.family===f.id).length+' Wichtel</small></div><div class="actions">'+b("family-invite","QR-Ausweis","",f.id)+b("family-edit","Ändern","secondary",f.id)+b("family-remove","Entfernen","danger",f.id)+'</div></div>').join(""):'<p class="empty">Noch keine Familien. Lege sie selbst an – die Anzahl bleibt flexibel.</p>')+'</section>'+invitationPanel()+'</div><section class="panel"><h2>Optionale private Vorlagen importieren</h2><p>Du brauchst keine fertige Handlung. Wenn du später eine passende private Vorlagendatei verwenden möchtest, kannst du sie hier importieren. Sie bleibt im verschlüsselten Tresor.</p><form id="import-plan"><label for="plan-file">Private JSON-Vorlage auswählen</label><input id="plan-file" type="file" accept=".json,application/json" required><button'+(vault.planImported?' disabled':'')+'>Vorlagen laden</button></form>'+(vault.planImported?'<p class="small">Vorlagen wurden bereits importiert.</p>':'')+'</section>'}
function familyOptions(selected=""){return opt("","Noch keiner Familie zugeteilt",selected)+vault.families.map(f=>opt(f.id,f.label+" · "+f.caseName,selected)).join("")}
function memberAdmin(){return '<div class="two"><section class="panel"><h2>Einzelne Wichtel</h2><p>Die Teilnehmer erhalten einen zufällig ausgewählten, einzigartigen Wichtelnamen. Familien können unabhängig voneinander wachsen.</p><form id="add-member">'+field("member-name","Echter Name","","text","required maxlength=100 autocomplete=off")+choose("member-family","Ermittlungsfamilie",familyOptions())+'<button>Wichtel hinzufügen</button></form><hr>'+(vault.members.length?vault.members.map(m=>'<div class="inline-row"><div><h3>'+esc(m.name)+'</h3><small>'+esc(m.alias)+' · '+esc(getFamily(m.family)?.label||"Ohne Familie")+'</small></div><div class="actions">'+b("member-invite","QR-Brief","",m.id)+b("member-edit","Ändern","secondary",m.id)+b("member-remove","Entfernen","danger",m.id)+'</div></div>').join(""):'<p class="empty">Noch keine Wichtel eingetragen.</p>')+'</section>'+invitationPanel()+'</div>'}
function storyAdmin(){const c=vault.chapters.find(x=>x.id===chapterId)||{title:"",sender:"Die Wichtelagentur",body:"",clue:"",answer:"",date:today(),targets:[],status:"draft"};const target=(id,label)=>'<label class="checkline"><input type="checkbox" name="targets" value="'+esc(id)+'"'+(c.targets.includes(id)?' checked':'')+'>'+esc(label)+'</label>';const statusLabels={draft:"Entwurf",ready:"Zur Veröffentlichung freigegeben",print:"Nur Druck / privat"};return '<div class="two"><section class="panel"><h2>'+(chapterId?"Brief bearbeiten":"Neuen Brief schreiben")+'</h2><form id="chapter-form">'+field("chapter-title","Titel",c.title,"text","required maxlength=160")+field("chapter-sender","Absender",c.sender,"text","required maxlength=100")+field("chapter-date","Veröffentlichungsdatum",c.date,"date","required")+area("chapter-body","Geschichte / Auftrag",c.body,7)+area("chapter-clue","Freiwilliges Rätsel (optional)",c.clue,2)+field("chapter-answer","Lösung (optional)",c.answer)+choose("chapter-status","Status",Object.entries(statusLabels).map(([v,l])=>opt(v,l,c.status)).join(""))+'<h3 class="field-title">Empfänger</h3><div class="checklist">'+target("public","Alle (öffentlich)")+vault.families.map(f=>target(f.id,f.label+" · "+f.caseName)).join("")+'</div><div class="actions"><button>Brief speichern</button>'+b("new-chapter","Neuer Entwurf","secondary")+'</div></form><p class="small">Nur freigegebene, fällige Kapitel werden exportiert. Private Druck-Briefe und Entwürfe bleiben im Tresor.</p></section><section class="panel"><h2>Dein Geschichtenarchiv</h2><p>Hier kennst du alle Handlungsstränge. Wähle einen Brief zum Bearbeiten oder Ausdrucken.</p>'+(vault.chapters.length?vault.chapters.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(x=>'<div class="inline-row"><div><h3>'+esc(x.title)+'</h3><small>'+esc(fmt(x.date))+' · '+esc(statusLabels[x.status]||"Entwurf")+'</small><small>'+esc(x.targets.map(groupName).join(", ")||"Ohne Zuordnung")+'</small></div><div class="actions">'+b("chapter-edit","Öffnen","",x.id)+b("chapter-print","Drucken","secondary",x.id)+b("chapter-copy","Text kopieren","secondary",x.id)+b("chapter-remove","Löschen","danger",x.id)+'</div></div>').join(""):'<p class="empty">Noch keine Geschichten. Schreibe einen ersten Brief, sobald du bereit bist.</p>')+'</section></div>'}
function drawAdmin(){
 const d=vault.draw;
 return '<section class="panel"><div class="eyebrow">Vertrauliche Auslosung</div><h2>Geheimer Weihnachtsauftrag</h2><div class="big-value">20 €</div><p>Geschenkbudget pro Person · 26. Dezember 2027. Jeder beschenkt genau eine andere Person, niemand sich selbst.</p>'+
 (d?'<div class="article-note">Ausgelost am '+esc(d.date)+'. Die gezogenen Personen bleiben auch für dich in dieser Übersicht verborgen. Kopiere die Links einzeln und sende sie nur an die jeweils angezeigte Person.</div>'+
 vault.members.map(m=>'<div class="inline-row"><div><h3>'+esc(m.name)+'</h3><small>Persönlicher Geschenkauftrag · bereit zum Verteilen</small></div><div class="actions">'+b("gift-copy","Geschenklink kopieren","",m.id)+'</div></div>').join("")+
 '<p class="small">Öffne die persönlichen Auftragslinks nicht selbst, wenn du überrascht werden möchtest. Im Bereich Finale können die Zuordnungen später ausdrücklich enthüllt werden.</p>'+b("reset-draw","Auslosung zurücksetzen","danger"):
 '<p>Die Auslosung sollte erst im November erfolgen, wenn die Teilnehmerliste weitgehend feststeht.</p><button data-action="draw"'+(vault.members.length<2?' disabled':'')+'>Geheim auslosen ('+vault.members.length+' Wichtel)</button>')+
 '<p class="small">Bereits verteilte Auftragslinks können nicht widerrufen werden. Bei Änderung der Teilnehmerliste nach Auslosung musst du neu auslosen und alte Aufträge ausdrücklich ersetzen.</p></section>';
}
function finaleAdmin(){const d=vault.draw;return '<section class="panel"><div class="eyebrow">26. Dezember 2027</div><h2>Die große Enthüllung</h2><p>Sammelt erst alle Geschenke, lasst alle raten und enthüllt dann, wer wen beschenkt hat.</p>'+(!d?'<p class="empty">Sobald die Auslosung abgeschlossen ist, erscheinen hier die Geschenkespuren.</p>':'<div class="finale-list">'+vault.members.map(rec=>{const giver=vault.members.find(p=>d.pairs[p.id]===rec.id);return '<article class="finale-card"><h3>Geschenk für '+esc(rec.name)+'</h3>'+(finalRevealed.has(rec.id)?'<p>Geschenk von <strong>'+esc(giver?.name||"—")+'</strong> ('+esc(giver?.alias||"") +')</p>'+b("final-hide","Verbergen","secondary",rec.id):b("final-reveal","Schenkenden enthüllen","",rec.id))+'</article>'}).join("")+'</div><div class="actions">'+b("reveal-all","Alle enthüllen")+b("hide-all","Alle verbergen","secondary")+'</div>')+'</section><section class="panel"><h2>Deine private Abschlussplanung</h2><form id="final-note">'+area("final-note-text","Nur in deinem Tresor",vault.finalNote,6)+'<button>Notiz speichern</button></form><p class="small">Diese Notizen werden nie in der Veröffentlichungsdatei gespeichert.</p></section>'}
function publishAdmin(){const ready=vault.chapters.filter(c=>released(c,today()));return '<div class="two"><section class="panel"><h2>Neue Wichtelpost veröffentlichen</h2><p>Heute sind '+ready.length+' freigegebene Kapitel zur Veröffentlichung bereit.</p><ol><li>Erzeuge die verschlüsselte Datei.</li><li>Lade nur diese Datei auf GitHub in dein Webseiten-Repository hoch und ersetze die bisherige Datei.</li><li>Warte auf die Aktualisierung und informiere die Familien.</li></ol>'+b("export","Verschlüsselte akten.js erstellen")+'<p class="small">Die Datei enthält deine öffentliche Startseite sowie ausschließlich fällige, freigegebene Kapitel. Familiennamen, Schlüssel, Geschenkaufträge, private Notizen und zukünftige Entwürfe fehlen. Öffentliche Kapitel sind unverschlüsselt, private Fallakten sind verschlüsselt.</p>'+b("whatsapp","WhatsApp-Ankündigung kopieren","secondary")+'</section><section class="panel"><h2>Deine private Sicherung</h2><p>Lade nach jeder größeren Änderung eine verschlüsselte Sicherung herunter, damit du den Tresor bei einem Gerätewechsel wiederherstellen kannst.</p>'+b("backup","Verschlüsselte Sicherung speichern")+ '<div class="article-note">Die Sicherung niemals auf GitHub hochladen. Das Passwort kann nicht zurückgesetzt werden.</div><p class="small">GitHub speichert öffentliche Dateien und ggf. ihre Versionsgeschichte. Ein einmal verteilter Schlüssel kann bereits heruntergeladene alte Inhalte nicht zurückholen. Verteile QR-Ausweise nur persönlich.</p></section></div>'}
function render(){document.querySelectorAll("nav button").forEach(n=>n.classList.toggle("active",n.dataset.nav===page));app.innerHTML=page==="admin"?adminPage():page==="story"?publicStories():page==="case"?casePage():page==="identity"?identityPage():home();renderQR()}
async function route(){const epoch=++routeEpoch;const h=location.hash.slice(1);const next=h.startsWith("akte=")?"case":h.startsWith("brief=")||h.startsWith("auftrag=")?"identity":["home","story","case","identity","admin"].includes(h)?h:"home";if(page==="admin"&&next!=="admin")lock();page=next;err="";if(h.startsWith("akte=")){familyData=null;familyToken=h.slice(5);try{const d=await openFamily(pub,familyToken);if(epoch!==routeEpoch)return;familyData=d}catch(e){if(epoch!==routeEpoch)return;err=e.message?.includes("noch nicht veröffentlicht")?e.message:"Diese Fallakte kann mit diesem Link nicht geöffnet werden."}}else if(h.startsWith("brief=")||h.startsWith("auftrag=")){letterData=null;revealed=false;letterKind=h.startsWith("auftrag=")?"gift":"identity";letterToken=h.slice(letterKind==="gift"?8:6);try{const d=await readToken(letterToken);if(epoch!==routeEpoch)return;if(d.v!==1||typeof d.alias!=="string"||(letterKind==="gift"&&(d.type!=="gift"||typeof d.recipient!=="string")))throw Error();letterData=d}catch{if(epoch!==routeEpoch)return;err="Dieser Wichtelbrief ist ungültig."}}render();window.scrollTo(0,0)}
async function runner(fn){if(busy)return;busy=true;try{err="";await fn()}catch(e){error(e instanceof Error?e.message:"Ein Fehler ist aufgetreten.")}finally{busy=false}}
function changeRoster(){return !vault.draw||confirm("Die Auslosung ist bereits erfolgt. Diese Änderung setzt sie zurück. Bereits verteilte Aufträge bleiben lesbar und müssen ersetzt werden. Fortfahren?")}
function privatePrint(title,body,sub="",clue=""){const el=$("#print");el.innerHTML='<div class="eyebrow">Die geheime Wichtelagentur · Wichteljahr 2027</div><div class="crest">❄</div><h1>'+esc(title)+'</h1><p>'+esc(sub)+'</p><p class="pre">'+esc(body)+'</p>'+(clue?'<h2>Geheimer Hinweis</h2><p>'+esc(clue)+'</p>':'')+'<p>Streng vertraulich · Nur für den Empfänger</p>';window.print()}
function validText(s,max=100){s=String(s??"").trim();if(!s||s.length>max)throw Error("Bitte einen gültigen Text eingeben.");return s}
function aliasSet(v){return new Set([...v.members.map(m=>m.alias),...v.retired].map(x=>x.toLocaleLowerCase("de")))}
function blankVault(){return {schema:1,members:[],retired:[],families:[],chapters:[],draw:null,finalNote:"",planImported:false,home:ensureHome(null)}}
async function importPlan(plan){if(plan?.version!==1||!Array.isArray(plan.groups)||plan.groups.length>50||!Array.isArray(plan.chapters)||plan.chapters.length>500)throw Error("Ungültige private Vorlage.");const groups=plan.groups.map(g=>({id:uid(),key:secret(),label:validText(g.label),caseName:validText(g.caseName)}));const chapters=plan.chapters.map(c=>{if(!Array.isArray(c.targets)||!["draft","ready","print"].includes(c.status)||!/^\d{4}-\d{2}-\d{2}$/.test(c.date))throw Error("Ungültiger Brief in der Vorlage.");const targets=c.targets.map(t=>t==="public"?"public":groups[t]?.id);if(targets.some(t=>!t))throw Error("Ungültige Familienzuordnung.");return {id:uid(),title:validText(c.title,160),body:validText(c.body,20000),sender:validText(c.sender),date:c.date,status:c.status,targets,clue:String(c.clue||""),answer:String(c.answer||"")}});return {...vault,families:[...vault.families,...groups],chapters:[...vault.chapters,...chapters],planImported:true,finalNote:[vault.finalNote,plan.finalNote||""].filter(Boolean).join("\n\n")}}
app.addEventListener("submit",e=>{e.preventDefault();runner(async()=>{switch(e.target.id){
case "unlock":{const pass=val("password"),stored=available();if(stored){try{const p=validatePacket(JSON.parse(stored));const k=await derive(pass,unb64(p.salt));vault=normalizeVault(await decrypt(k,p));vaultKey=k;vaultSalt=unb64(p.salt)}catch{throw Error("Passwort falsch oder Sicherung beschädigt.")}}else{if(pass.length<12||pass!==val("confirm-password"))throw Error("Die Passwörter stimmen nicht überein oder sind zu kurz.");vaultSalt=random(16);vaultKey=await derive(pass,vaultSalt);await persist(blankVault())}render();toast("Tresor geöffnet.");break}
case "restore":{const f=$("#backup-file").files[0];if(!f||f.size>3000000)throw Error("Ungültige Sicherungsdatei.");let p,k,v;try{p=validatePacket(JSON.parse(await f.text()));k=await derive(val("backup-password"),unb64(p.salt));v=normalizeVault(await decrypt(k,p))}catch{throw Error("Sicherung ungültig oder Passwort falsch.")}if(available()&&!confirm("Den bisherigen Tresor ersetzen?"))return;localStorage.setItem(STORE,JSON.stringify(p));vault=v;vaultKey=k;vaultSalt=unb64(p.salt);render();toast("Sicherung wiederhergestellt.");break}
case "open-link":{linkInput=val("access-link").trim();let h;try{h=new URL(linkInput,base()).hash;if(!/^#(akte|brief|auftrag)=/.test(h))throw Error()}catch{throw Error("Bitte den vollständigen persönlichen Link einfügen.")}location.hash=h;route();break}
case "add-family":{if(!vault)return;const f={id:uid(),key:secret(),label:validText(val("family-label")),caseName:validText(val("case-name"))};await persist({...vault,families:[...vault.families,f]});selected="family:"+f.id;render();toast("Familie angelegt.");break}
case "import-plan":{if(!vault||vault.planImported)return;const f=$("#plan-file").files[0];if(!f||f.size>1000000)throw Error("Ungültige Vorlagendatei.");await persist(await importPlan(JSON.parse(await f.text())));render();toast("Private Vorlagen importiert.");break}
case "add-member":{if(!vault||!changeRoster())return;const name=validText(val("member-name")),alias=makeAlias(aliasSet(vault)),family=val("member-family");const m={id:uid(),name,alias,family,token:await makeToken({v:1,alias})};await persist({...vault,members:[...vault.members,m],draw:null});selected="member:"+m.id;render();toast("Wichtel hinzugefügt.");break}
case "chapter-form":{if(!vault)return;const targets=Array.from(e.target.querySelectorAll('input[name="targets"]:checked'),n=>n.value);if(!targets.length)throw Error("Bitte mindestens einen Empfänger auswählen.");if(targets.includes("public")&&targets.length>1)throw Error("Ein öffentlicher Brief ist ohnehin für alle sichtbar. Bitte nur „Alle“ auswählen oder die Familien einzeln markieren.");const c={id:chapterId||uid(),title:validText(val("chapter-title"),160),sender:validText(val("chapter-sender")),date:val("chapter-date"),body:validText(val("chapter-body"),20000),clue:val("chapter-clue"),answer:val("chapter-answer"),status:val("chapter-status"),targets};if(!/^\d{4}-\d{2}-\d{2}$/.test(c.date))throw Error("Bitte ein gültiges Datum wählen.");await persist({...vault,chapters:[...vault.chapters.filter(x=>x.id!==c.id),c]});chapterId=null;render();toast("Brief gespeichert.");break}
case "home-form":await persist({...vault,home:{title:validText(val("home-title"),100),intro:validText(val("home-intro"),800),note:val("home-note").slice(0,1500)}});render();toast("Startseite gespeichert. Zum Veröffentlichen akten.js exportieren.");break;
case "final-note":await persist({...vault,finalNote:val("final-note-text")});toast("Private Notiz gespeichert.");break;
}})});
document.addEventListener("click",e=>{const n=e.target.closest("[data-nav],[data-action]");if(!n)return;if(n.dataset.nav){e.preventDefault();go(n.dataset.nav);return}runner(async()=>{const a=n.dataset.action,id=n.dataset.id;
if(a==="unseal"){revealed=true;render();return}if(a==="seal"){revealed=false;render();return}
if(a==="close-case"){familyToken="";familyData=null;linkInput="";go("case");return}if(a==="close-letter"){letterToken="";letterData=null;linkInput="";revealed=false;go("identity");return}
if(!vault)return;
switch(a){
case "tab":if(tab==="finale"&&id!=="finale")finalRevealed.clear();tab=id;selected=null;chapterId=null;render();break;
case "lock":lock();render();break;
case "family-invite":selected="family:"+id;render();break;
case "member-invite":selected="member:"+id;render();break;
case "gift-copy":{const m=getMember(id);if(m&&vault.draw?.tokens?.[id])await copy(gLink(m));break;}
case "family-edit":{const f=getFamily(id);const label=prompt("Interner Familienname:",f.label);if(label===null)return;const caseName=prompt("Fallaktenname:",f.caseName);if(caseName===null)return;await persist({...vault,families:vault.families.map(x=>x.id===id?{...x,label:validText(label),caseName:validText(caseName)}:x)});render();break}
case "family-remove":{const f=getFamily(id);if(!confirm(f.label+" entfernen? Personen bleiben erhalten, Kapitel-Zuordnungen werden entfernt. Alte veröffentlichte Daten können weiterhin zugänglich sein."))return;await persist({...vault,families:vault.families.filter(x=>x.id!==id),members:vault.members.map(m=>m.family===id?{...m,family:""}:m),chapters:vault.chapters.map(c=>({...c,targets:c.targets.filter(t=>t!==id)}))});selected=null;render();break}
case "member-edit":{const m=getMember(id);const name=prompt("Echter Name:",m.name);if(name===null)return;const alias=prompt("Geheimer Wichtelname (alte Links bleiben lesbar):",m.alias);if(alias===null)return;const nn=validText(name),aa=validText(alias,90);if(aa.toLocaleLowerCase("de")!==m.alias.toLocaleLowerCase("de")&&aliasSet(vault).has(aa.toLocaleLowerCase("de")))throw Error("Dieser Wichtelname wurde bereits vergeben.");const changed=nn!==m.name||aa!==m.alias;if(changed&&!changeRoster())return;
const familyChoices=vault.families.map((f,i)=>i+1+": "+f.label).join("\n");const current=vault.families.findIndex(f=>f.id===m.family)+1;const answer=prompt("Familienzuordnung (0 = keine):\n"+familyChoices,String(current));if(answer===null)return;const idx=Number(answer);if(!/^\d+$/.test(answer)||idx<0||idx>vault.families.length)throw Error("Ungültige Familiennummer.");
await persist({...vault,draw:changed?null:vault.draw,retired:aa.toLocaleLowerCase("de")!==m.alias.toLocaleLowerCase("de")?[...vault.retired,m.alias]:vault.retired,members:await Promise.all(vault.members.map(async p=>p.id===id?{...p,name:nn,alias:aa,family:idx?vault.families[idx-1].id:"",token:aa===m.alias?m.token:await makeToken({v:1,alias:aa})}:p))});render();break}
case "member-remove":if(confirm(getMember(id).name+" entfernen?")&&changeRoster()){await persist({...vault,retired:[...vault.retired,getMember(id).alias],members:vault.members.filter(m=>m.id!==id),draw:null});selected=null;render()}break;
case "new-chapter":chapterId=null;render();break;
case "chapter-edit":chapterId=id;render();window.scrollTo(0,0);break;
case "chapter-print":{const c=vault.chapters.find(x=>x.id===id);privatePrint(c.title,c.body,c.sender+" · "+fmt(c.date)+" · Für: "+c.targets.map(groupName).join(", "),c.clue);break}
case "chapter-copy":{const c=vault.chapters.find(x=>x.id===id);await copy(c.title+"\n\n"+c.body+(c.clue?"\n\nGeheimer Hinweis: "+c.clue:"")+"\n\n"+c.sender);break}
case "chapter-remove":if(confirm("Brief wirklich löschen? Bereits zuvor veröffentlichte Inhalte können weiterhin lesbar sein.")){await persist({...vault,chapters:vault.chapters.filter(c=>c.id!==id)});if(chapterId===id)chapterId=null;render()}break;
case "draw":{if(vault.draw||!confirm("Jetzt verbindlich auslosen? Jede Person beschenkt genau eine andere."))return;const pairs=drawPairs(vault.members),tokens={};for(const m of vault.members)tokens[m.id]=await makeToken({v:1,type:"gift",alias:m.alias,recipient:getMember(pairs[m.id]).name});await persist({...vault,draw:{date:today(),pairs,tokens}});render();toast("Auslosung abgeschlossen.");break}
case "reset-draw":if(confirm("Auslosung löschen? Bereits verteilte Aufträge bleiben lesbar und müssen ersetzt werden.")){await persist({...vault,draw:null});selected=null;finalRevealed.clear();render()}break;
case "final-reveal":if(confirm("Diesen Schenkenden jetzt wirklich enthüllen?")){finalRevealed.add(id);render()}break;
case "final-hide":finalRevealed.delete(id);render();break;
case "reveal-all":if(confirm("Alle Zuordnungen enthüllen?")){finalRevealed=new Set(vault.members.map(m=>m.id));render()}break;
case "hide-all":finalRevealed.clear();render();break;
case "copy-link":{const s=selectedInvite();if(s)await copy(s.link);break}
case "download-qr":{const s=selectedInvite();if(s){const a=document.createElement("a");try{const canvas=document.createElement("canvas");drawQR(canvas,s.link);a.href=canvas.toDataURL("image/png");a.download="wichtel-qr.png";if(!a.href.startsWith("data:image/png"))throw Error()}catch{a.href=qrImage(s.link);a.download="wichtel-qr.svg"}a.click()}break}
case "print":{const s=selectedInvite();if(!s)return;$("#print").innerHTML='<div class="eyebrow">Die geheime Wichtelagentur · Wichteljahr 2027</div><div class="crest">❄</div><h1>'+esc(s.title)+'</h1><p>Für <strong>'+esc(s.label)+'</strong></p><p>'+esc(s.text)+'</p><img id="print-qr" width="280" height="280" alt="Persönlicher QR-Code"><p class="small">Diesen persönlichen Ausweis nicht weitergeben.</p>';const printed=$("#print-qr");printed.addEventListener("load",()=>window.print(),{once:true});printed.addEventListener("error",()=>error("Der QR-Code konnte nicht gedruckt werden."),{once:true});printed.src=qrImage(s.link);break}
case "backup":download("wichtelagentur-sicherung-"+today()+".json",available());toast("Verschlüsselte Sicherung heruntergeladen.");break;
case "export":{const p=await makePublication(vault,today());p.home=ensureHome(vault.home);download("akten.js","window.WICHTEL_AKTEN = "+JSON.stringify(p,null,2)+";\n","text/javascript");toast("Datei erstellt. Nur diese Datei bei GitHub hochladen.");break}
case "whatsapp":await copy("🔔 Neue Nachricht aus der Wichtelagentur!\n\nIm Hauptquartier wartet neue Wichtelpost. Öffnet eure Fallakte mit eurem persönlichen Ausweis. Niemand muss antworten.\n\n"+base());break;
}})});
document.addEventListener("toggle",e=>{
 const item=e.target;
 if(!item?.matches?.("details.wichtel-letter")||!item.open)return;
 for(const other of app.querySelectorAll("details.wichtel-letter[open]")){
  if(other!==item)other.open=false;
 }
},true);
window.addEventListener("hashchange",route);
window.addEventListener("storage",e=>{if(e.key===STORE&&vault){lock();render();toast("Der Tresor wurde in einem anderen Tab geändert.")}});
window.addEventListener("afterprint",()=>$("#print").replaceChildren());
route();
