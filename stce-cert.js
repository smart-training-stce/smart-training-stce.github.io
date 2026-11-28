/* =====================================================================
   شهادة الإتمام بالشكل الرسمي لمركز التميز + كود QR للتحقق (إضافة 28 نوفمبر)
   الملف ده بيتحمّل بس وقت عمل شهادة أو فتح صفحة التحقق.
   window.__stceCert.build(d) => عنصر الشهادة (A4 طولي 794×1123)
   window.__stceCert.qrSvg(text, color) => رسمة QR (SVG)
   - مكتبة QR: QRCode for JavaScript, (c) 2009 Kazuhiko Arase, MIT license.
   ===================================================================== */
(function(){
'use strict';
var __m={};function __r(n){n=n.replace('./','');return __m[n];}
(function(){var module={exports:{}};var exports=module.exports;var require=__r;
module.exports = {
    MODE_NUMBER :       1 << 0,
    MODE_ALPHA_NUM :    1 << 1,
    MODE_8BIT_BYTE :    1 << 2,
    MODE_KANJI :        1 << 3
};

__m['QRMode']=module.exports;})();
(function(){var module={exports:{}};var exports=module.exports;var require=__r;
module.exports = {
	L : 1,
	M : 0,
	Q : 3,
	H : 2
};


__m['QRErrorCorrectLevel']=module.exports;})();
(function(){var module={exports:{}};var exports=module.exports;var require=__r;
module.exports = {
	PATTERN000 : 0,
	PATTERN001 : 1,
	PATTERN010 : 2,
	PATTERN011 : 3,
	PATTERN100 : 4,
	PATTERN101 : 5,
	PATTERN110 : 6,
	PATTERN111 : 7
};

__m['QRMaskPattern']=module.exports;})();
(function(){var module={exports:{}};var exports=module.exports;var require=__r;
var QRMath = {

	glog : function(n) {
	
		if (n < 1) {
			throw new Error("glog(" + n + ")");
		}
		
		return QRMath.LOG_TABLE[n];
	},
	
	gexp : function(n) {
	
		while (n < 0) {
			n += 255;
		}
	
		while (n >= 256) {
			n -= 255;
		}
	
		return QRMath.EXP_TABLE[n];
	},
	
	EXP_TABLE : new Array(256),
	
	LOG_TABLE : new Array(256)

};
	
for (var i = 0; i < 8; i++) {
	QRMath.EXP_TABLE[i] = 1 << i;
}
for (var i = 8; i < 256; i++) {
	QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4]
		^ QRMath.EXP_TABLE[i - 5]
		^ QRMath.EXP_TABLE[i - 6]
		^ QRMath.EXP_TABLE[i - 8];
}
for (var i = 0; i < 255; i++) {
	QRMath.LOG_TABLE[QRMath.EXP_TABLE[i] ] = i;
}

module.exports = QRMath;

__m['QRMath']=module.exports;})();
(function(){var module={exports:{}};var exports=module.exports;var require=__r;
var QRMath = __r('./QRMath');

function QRPolynomial(num, shift) {
	if (num.length === undefined) {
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

	get : function(index) {
		return this.num[index];
	},
	
	getLength : function() {
		return this.num.length;
	},
	
	multiply : function(e) {
	
		var num = new Array(this.getLength() + e.getLength() - 1);
	
		for (var i = 0; i < this.getLength(); i++) {
			for (var j = 0; j < e.getLength(); j++) {
				num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i) ) + QRMath.glog(e.get(j) ) );
			}
		}
	
		return new QRPolynomial(num, 0);
	},
	
	mod : function(e) {
	
		if (this.getLength() - e.getLength() < 0) {
			return this;
		}
	
		var ratio = QRMath.glog(this.get(0) ) - QRMath.glog(e.get(0) );
	
		var num = new Array(this.getLength() );
		
		for (var i = 0; i < this.getLength(); i++) {
			num[i] = this.get(i);
		}
		
		for (var x = 0; x < e.getLength(); x++) {
			num[x] ^= QRMath.gexp(QRMath.glog(e.get(x) ) + ratio);
		}
	
		// recursive call
		return new QRPolynomial(num, 0).mod(e);
	}
};

module.exports = QRPolynomial;

__m['QRPolynomial']=module.exports;})();
(function(){var module={exports:{}};var exports=module.exports;var require=__r;
var QRErrorCorrectLevel = __r('./QRErrorCorrectLevel');

function QRRSBlock(totalCount, dataCount) {
	this.totalCount = totalCount;
	this.dataCount  = dataCount;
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
	
	if (rsBlock === undefined) {
		throw new Error("bad rs block @ typeNumber:" + typeNumber + "/errorCorrectLevel:" + errorCorrectLevel);
	}

	var length = rsBlock.length / 3;
	
	var list = [];
	
	for (var i = 0; i < length; i++) {

		var count = rsBlock[i * 3 + 0];
		var totalCount = rsBlock[i * 3 + 1];
		var dataCount  = rsBlock[i * 3 + 2];

		for (var j = 0; j < count; j++) {
			list.push(new QRRSBlock(totalCount, dataCount) );	
		}
	}
	
	return list;
};

QRRSBlock.getRsBlockTable = function(typeNumber, errorCorrectLevel) {

	switch(errorCorrectLevel) {
	case QRErrorCorrectLevel.L :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
	case QRErrorCorrectLevel.M :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
	case QRErrorCorrectLevel.Q :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
	case QRErrorCorrectLevel.H :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
	default :
		return undefined;
	}
};

module.exports = QRRSBlock;

__m['QRRSBlock']=module.exports;})();
(function(){var module={exports:{}};var exports=module.exports;var require=__r;
function QRBitBuffer() {
	this.buffer = [];
	this.length = 0;
}

QRBitBuffer.prototype = {

	get : function(index) {
		var bufIndex = Math.floor(index / 8);
		return ( (this.buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
	},
	
	put : function(num, length) {
		for (var i = 0; i < length; i++) {
			this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
		}
	},
	
	getLengthInBits : function() {
		return this.length;
	},
	
	putBit : function(bit) {
	
		var bufIndex = Math.floor(this.length / 8);
		if (this.buffer.length <= bufIndex) {
			this.buffer.push(0);
		}
	
		if (bit) {
			this.buffer[bufIndex] |= (0x80 >>> (this.length % 8) );
		}
	
		this.length++;
	}
};

module.exports = QRBitBuffer;

__m['QRBitBuffer']=module.exports;})();
(function(){var module={exports:{}};var exports=module.exports;var require=__r;
var QRMode = __r('./QRMode');

function QR8bitByte(data) {
	this.mode = QRMode.MODE_8BIT_BYTE;
	this.data = data;
}

QR8bitByte.prototype = {

	getLength : function() {
		return this.data.length;
	},
	
	write : function(buffer) {
		for (var i = 0; i < this.data.length; i++) {
			// not JIS ...
			buffer.put(this.data.charCodeAt(i), 8);
		}
	}
};

module.exports = QR8bitByte;

__m['QR8bitByte']=module.exports;})();
(function(){var module={exports:{}};var exports=module.exports;var require=__r;
var QRMode = __r('./QRMode');
var QRPolynomial = __r('./QRPolynomial');
var QRMath = __r('./QRMath');
var QRMaskPattern = __r('./QRMaskPattern');

var QRUtil = {

    PATTERN_POSITION_TABLE : [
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

    G15 : (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0),
    G18 : (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0),
    G15_MASK : (1 << 14) | (1 << 12) | (1 << 10)    | (1 << 4) | (1 << 1),

    getBCHTypeInfo : function(data) {
        var d = data << 10;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
            d ^= (QRUtil.G15 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) ) );    
        }
        return ( (data << 10) | d) ^ QRUtil.G15_MASK;
    },

    getBCHTypeNumber : function(data) {
        var d = data << 12;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
            d ^= (QRUtil.G18 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) ) );    
        }
        return (data << 12) | d;
    },

    getBCHDigit : function(data) {

        var digit = 0;

        while (data !== 0) {
            digit++;
            data >>>= 1;
        }

        return digit;
    },

    getPatternPosition : function(typeNumber) {
        return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
    },

    getMask : function(maskPattern, i, j) {
        
        switch (maskPattern) {
            
        case QRMaskPattern.PATTERN000 : return (i + j) % 2 === 0;
        case QRMaskPattern.PATTERN001 : return i % 2 === 0;
        case QRMaskPattern.PATTERN010 : return j % 3 === 0;
        case QRMaskPattern.PATTERN011 : return (i + j) % 3 === 0;
        case QRMaskPattern.PATTERN100 : return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 === 0;
        case QRMaskPattern.PATTERN101 : return (i * j) % 2 + (i * j) % 3 === 0;
        case QRMaskPattern.PATTERN110 : return ( (i * j) % 2 + (i * j) % 3) % 2 === 0;
        case QRMaskPattern.PATTERN111 : return ( (i * j) % 3 + (i + j) % 2) % 2 === 0;

        default :
            throw new Error("bad maskPattern:" + maskPattern);
        }
    },

    getErrorCorrectPolynomial : function(errorCorrectLength) {

        var a = new QRPolynomial([1], 0);

        for (var i = 0; i < errorCorrectLength; i++) {
            a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0) );
        }

        return a;
    },

    getLengthInBits : function(mode, type) {

        if (1 <= type && type < 10) {

            // 1 - 9

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 10;
            case QRMode.MODE_ALPHA_NUM  : return 9;
            case QRMode.MODE_8BIT_BYTE  : return 8;
            case QRMode.MODE_KANJI      : return 8;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 27) {

            // 10 - 26

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 12;
            case QRMode.MODE_ALPHA_NUM  : return 11;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 10;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 41) {

            // 27 - 40

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 14;
            case QRMode.MODE_ALPHA_NUM  : return 13;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 12;
            default :
                throw new Error("mode:" + mode);
            }

        } else {
            throw new Error("type:" + type);
        }
    },

    getLostPoint : function(qrCode) {
        
        var moduleCount = qrCode.getModuleCount();
        var lostPoint = 0;
        var row = 0; 
        var col = 0;

        
        // LEVEL1
        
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

                        if (dark === qrCode.isDark(row + r, col + c) ) {
                            sameCount++;
                        }
                    }
                }

                if (sameCount > 5) {
                    lostPoint += (3 + sameCount - 5);
                }
            }
        }

        // LEVEL2

        for (row = 0; row < moduleCount - 1; row++) {
            for (col = 0; col < moduleCount - 1; col++) {
                var count = 0;
                if (qrCode.isDark(row,     col    ) ) count++;
                if (qrCode.isDark(row + 1, col    ) ) count++;
                if (qrCode.isDark(row,     col + 1) ) count++;
                if (qrCode.isDark(row + 1, col + 1) ) count++;
                if (count === 0 || count === 4) {
                    lostPoint += 3;
                }
            }
        }

        // LEVEL3

        for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount - 6; col++) {
                if (qrCode.isDark(row, col) && 
                        !qrCode.isDark(row, col + 1) && 
                         qrCode.isDark(row, col + 2) && 
                         qrCode.isDark(row, col + 3) && 
                         qrCode.isDark(row, col + 4) && 
                        !qrCode.isDark(row, col + 5) && 
                         qrCode.isDark(row, col + 6) ) {
                    lostPoint += 40;
                }
            }
        }

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount - 6; row++) {
                if (qrCode.isDark(row, col) &&
                        !qrCode.isDark(row + 1, col) &&
                         qrCode.isDark(row + 2, col) &&
                         qrCode.isDark(row + 3, col) &&
                         qrCode.isDark(row + 4, col) &&
                        !qrCode.isDark(row + 5, col) &&
                         qrCode.isDark(row + 6, col) ) {
                    lostPoint += 40;
                }
            }
        }

        // LEVEL4
        
        var darkCount = 0;

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount; row++) {
                if (qrCode.isDark(row, col) ) {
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

__m['QRUtil']=module.exports;})();
(function(){var module={exports:{}};var exports=module.exports;var require=__r;
//---------------------------------------------------------------------
// QRCode for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//   http://www.opensource.org/licenses/mit-license.php
//
// The word "QR Code" is registered trademark of 
// DENSO WAVE INCORPORATED
//   http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------
// Modified to work in node for this project (and some refactoring)
//---------------------------------------------------------------------

var QR8bitByte = __r('./QR8bitByte');
var QRUtil = __r('./QRUtil');
var QRPolynomial = __r('./QRPolynomial');
var QRRSBlock = __r('./QRRSBlock');
var QRBitBuffer = __r('./QRBitBuffer');

function QRCode(typeNumber, errorCorrectLevel) {
	this.typeNumber = typeNumber;
	this.errorCorrectLevel = errorCorrectLevel;
	this.modules = null;
	this.moduleCount = 0;
	this.dataCache = null;
	this.dataList = [];
}

QRCode.prototype = {
	
	addData : function(data) {
		var newData = new QR8bitByte(data);
		this.dataList.push(newData);
		this.dataCache = null;
	},
	
	isDark : function(row, col) {
		if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
			throw new Error(row + "," + col);
		}
		return this.modules[row][col];
	},

	getModuleCount : function() {
		return this.moduleCount;
	},
	
	make : function() {
		// Calculate automatically typeNumber if provided is < 1
		if (this.typeNumber < 1 ){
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
					buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
					data.write(buffer);
				}
				if (buffer.getLengthInBits() <= totalDataCount * 8)
					break;
			}
			this.typeNumber = typeNumber;
		}
		this.makeImpl(false, this.getBestMaskPattern() );
	},
	
	makeImpl : function(test, maskPattern) {
		
		this.moduleCount = this.typeNumber * 4 + 17;
		this.modules = new Array(this.moduleCount);
		
		for (var row = 0; row < this.moduleCount; row++) {
			
			this.modules[row] = new Array(this.moduleCount);
			
			for (var col = 0; col < this.moduleCount; col++) {
				this.modules[row][col] = null;//(col + row) % 3;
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

	setupPositionProbePattern : function(row, col)  {
		
		for (var r = -1; r <= 7; r++) {
			
			if (row + r <= -1 || this.moduleCount <= row + r) continue;
			
			for (var c = -1; c <= 7; c++) {
				
				if (col + c <= -1 || this.moduleCount <= col + c) continue;
				
				if ( (0 <= r && r <= 6 && (c === 0 || c === 6) ) || 
                     (0 <= c && c <= 6 && (r === 0 || r === 6) ) || 
                     (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
					this.modules[row + r][col + c] = true;
				} else {
					this.modules[row + r][col + c] = false;
				}
			}		
		}		
	},
	
	getBestMaskPattern : function() {
	
		var minLostPoint = 0;
		var pattern = 0;
	
		for (var i = 0; i < 8; i++) {
			
			this.makeImpl(true, i);
	
			var lostPoint = QRUtil.getLostPoint(this);
	
			if (i === 0 || minLostPoint >  lostPoint) {
				minLostPoint = lostPoint;
				pattern = i;
			}
		}
	
		return pattern;
	},
	
	createMovieClip : function(target_mc, instance_name, depth) {
	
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

	setupTimingPattern : function() {
		
		for (var r = 8; r < this.moduleCount - 8; r++) {
			if (this.modules[r][6] !== null) {
				continue;
			}
			this.modules[r][6] = (r % 2 === 0);
		}
	
		for (var c = 8; c < this.moduleCount - 8; c++) {
			if (this.modules[6][c] !== null) {
				continue;
			}
			this.modules[6][c] = (c % 2 === 0);
		}
	},
	
	setupPositionAdjustPattern : function() {
	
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
					
						if (Math.abs(r) === 2 || 
                            Math.abs(c) === 2 ||
                            (r === 0 && c === 0) ) {
							this.modules[row + r][col + c] = true;
						} else {
							this.modules[row + r][col + c] = false;
						}
					}
				}
			}
		}
	},
	
	setupTypeNumber : function(test) {
	
		var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
        var mod;
	
		for (var i = 0; i < 18; i++) {
			mod = (!test && ( (bits >> i) & 1) === 1);
			this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
		}
	
		for (var x = 0; x < 18; x++) {
			mod = (!test && ( (bits >> x) & 1) === 1);
			this.modules[x % 3 + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
		}
	},
	
	setupTypeInfo : function(test, maskPattern) {
	
		var data = (this.errorCorrectLevel << 3) | maskPattern;
		var bits = QRUtil.getBCHTypeInfo(data);
        var mod;
	
		// vertical		
		for (var v = 0; v < 15; v++) {
	
			mod = (!test && ( (bits >> v) & 1) === 1);
	
			if (v < 6) {
				this.modules[v][8] = mod;
			} else if (v < 8) {
				this.modules[v + 1][8] = mod;
			} else {
				this.modules[this.moduleCount - 15 + v][8] = mod;
			}
		}
	
		// horizontal
		for (var h = 0; h < 15; h++) {
	
			mod = (!test && ( (bits >> h) & 1) === 1);
			
			if (h < 8) {
				this.modules[8][this.moduleCount - h - 1] = mod;
			} else if (h < 9) {
				this.modules[8][15 - h - 1 + 1] = mod;
			} else {
				this.modules[8][15 - h - 1] = mod;
			}
		}
	
		// fixed module
		this.modules[this.moduleCount - 8][8] = (!test);
	
	},
	
	mapData : function(data, maskPattern) {
		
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
							dark = ( ( (data[byteIndex] >>> bitIndex) & 1) === 1);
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

QRCode.PAD0 = 0xEC;
QRCode.PAD1 = 0x11;

QRCode.createData = function(typeNumber, errorCorrectLevel, dataList) {
	
	var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
	
	var buffer = new QRBitBuffer();
	
	for (var i = 0; i < dataList.length; i++) {
		var data = dataList[i];
		buffer.put(data.mode, 4);
		buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
		data.write(buffer);
	}

	// calc num max data.
	var totalDataCount = 0;
	for (var x = 0; x < rsBlocks.length; x++) {
		totalDataCount += rsBlocks[x].dataCount;
	}

	if (buffer.getLengthInBits() > totalDataCount * 8) {
		throw new Error("code length overflow. (" + 
            buffer.getLengthInBits() + 
            ">" +  
            totalDataCount * 8 + 
            ")");
	}

	// end code
	if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
		buffer.put(0, 4);
	}

	// padding
	while (buffer.getLengthInBits() % 8 !== 0) {
		buffer.putBit(false);
	}

	// padding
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
			dcdata[r][i] = 0xff & buffer.buffer[i + offset];
		}
		offset += dcCount;
		
		var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
		var rawPoly = new QRPolynomial(dcdata[r], rsPoly.getLength() - 1);

		var modPoly = rawPoly.mod(rsPoly);
		ecdata[r] = new Array(rsPoly.getLength() - 1);
		for (var x = 0; x < ecdata[r].length; x++) {
            var modIndex = x + modPoly.getLength() - ecdata[r].length;
			ecdata[r][x] = (modIndex >= 0)? modPoly.get(modIndex) : 0;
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

__m['index']=module.exports;})();
var QRCodeLib = __m['index'], QRLevel = __m['QRErrorCorrectLevel'];
var A = {"mmp": "data:image/webp;base64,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", "stce": "data:image/webp;base64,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", "tuv": "data:image/webp;base64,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", "cap": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMDAgMjAwIj4gIDxkZWZzPiAgICA8bGluZWFyR3JhZGllbnQgaWQ9InRvcCIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzNhM2Q0NCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzExMTMxNyIvPjwvbGluZWFyR3JhZGllbnQ+ICAgIDxsaW5lYXJHcmFkaWVudCBpZD0iYmFuZCIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzJhMmMzMSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzBiMGMwZiIvPjwvbGluZWFyR3JhZGllbnQ+ICAgIDxsaW5lYXJHcmFkaWVudCBpZD0iZ29sZCIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjAiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2I4ODYwYiIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNmM2QyN2EiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNhODc2MGEiLz48L2xpbmVhckdyYWRpZW50PiAgPC9kZWZzPiAgPHBhdGggZD0iTTU4IDkyIEw1OCAxMjggUTEwMCAxNTAgMTQyIDEyOCBMMTQyIDkyIFoiIGZpbGw9InVybCgjYmFuZCkiLz4gIDxwYXRoIGQ9Ik01OCAxMjIgUTEwMCAxNDQgMTQyIDEyMiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ1cmwoI2dvbGQpIiBzdHJva2Utd2lkdGg9IjUiLz4gIDxwYXRoIGQ9Ik0xMDAgNDAgTDE4OCA3OCBMMTAwIDExNiBMMTIgNzggWiIgZmlsbD0idXJsKCN0b3ApIi8+ICA8cGF0aCBkPSJNMTAwIDQwIEwxODggNzggTDEwMCAxMTYiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzRiNGY1NyIgc3Ryb2tlLXdpZHRoPSIxLjUiLz4gIDxjaXJjbGUgY3g9IjEwMCIgY3k9Ijc4IiByPSI1IiBmaWxsPSJ1cmwoI2dvbGQpIi8+ICA8cGF0aCBkPSJNMTAwIDc4IFExMzAgODQgMTUwIDkyIEwxNTAgMTQwIiBmaWxsPSJub25lIiBzdHJva2U9InVybCgjZ29sZCkiIHN0cm9rZS13aWR0aD0iMyIvPiAgPHBhdGggZD0iTTE0NCAxMzggTDE1NiAxMzggTDE2MCAxNzYgTDE0MCAxNzYgWiIgZmlsbD0idXJsKCNnb2xkKSIvPiAgPHBhdGggZD0iTTE0NSAxNTAgTDE0NSAxNzQgTTE1MCAxNTAgTDE1MCAxNzUgTTE1NSAxNTAgTDE1NSAxNzQiIHN0cm9rZT0iIzlhNmQwOCIgc3Ryb2tlLXdpZHRoPSIxLjIiLz48L3N2Zz4="};
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function qrSvg(text, color){
  var q = new QRCodeLib(-1, QRLevel.M); q.addData(String(text)); q.make();
  var n = q.getModuleCount(), b = 2, d = '';
  for(var r = 0; r < n; r++) for(var c = 0; c < n; c++) if(q.isDark(r, c)) d += 'M' + (c + b) + ' ' + (r + b) + 'h1v1h-1z';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + 2 * b) + ' ' + (n + 2 * b) + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="' + (color || '#16213E') + '"/></svg>';
}
var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
function arNum(v){ return String(v).replace(/[0-9]/g, function(x){ return AR_DIGITS[+x]; }); }
function dAr(ms){ if(!ms) return '…'; var t = new Date(ms); return arNum(t.getFullYear() + '/' + (t.getMonth() + 1) + '/' + t.getDate()); }
function dEn(ms){ if(!ms) return '…'; try{ return new Date(ms).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); }catch(e){ return ''; } }
var GRADE_EN = { 'ممتاز':'Excellent', 'جيد جدًا':'Very Good', 'جيد':'Good', 'مقبول':'Pass' };
function build(d){
  var en = d.lang === 'en';
  var w = document.createElement('div');
  w.setAttribute('dir', en ? 'ltr' : 'rtl');
  w.style.cssText = 'width:794px;height:1123px;background:#fff;box-sizing:border-box;border:22px solid #8B6914;padding:12px;position:relative;font-family:Cairo,sans-serif;color:#111;';
  var logos = en
    ? '<img src="' + A.stce + '" style="height:96px"><img src="' + A.tuv + '" style="height:112px"><img src="' + A.mmp + '" style="height:118px">'
    : '<img src="' + A.tuv + '" style="height:112px"><img src="' + A.mmp + '" style="height:118px"><img src="' + A.stce + '" style="height:96px">';
  var qr = '<div style="text-align:center;font-size:11px;color:#4a5672;width:170px">' +
    '<div style="width:96px;height:96px;margin:0 auto 3px">' + qrSvg(d.verifyUrl || d.serial || '') + '</div>' +
    (en ? 'Scan to verify' : 'امسح الكود للتحقق') + '<div style="font-family:monospace;color:#16213E;font-size:11.5px;direction:ltr;white-space:nowrap">' + esc(d.serial || '') + '</div></div>';
  var orn = '<div style="display:flex;align-items:center;justify-content:center;gap:10px;margin:2px 0 0"><span style="width:90px;height:2px;background:linear-gradient(90deg,transparent,#c9a227)"></span><span style="width:9px;height:9px;transform:rotate(45deg);background:#c9a227"></span><span style="width:90px;height:2px;background:linear-gradient(270deg,transparent,#c9a227)"></span></div>';
  var body;
  if(!en){
    body =
      '<div style="text-align:center;font-family:\'Reem Kufi\',Cairo,sans-serif;font-weight:700;font-size:66px;line-height:1.1;color:#178a2f;letter-spacing:3px">شهـادة</div>' + orn +
      '<div style="text-align:center;margin-top:6px"><img src="' + A.cap + '" style="height:110px"></div>' +
      '<div style="text-align:center;font-weight:900;font-size:21px;margin-top:22px">يشهد مركز التميز العلمي والتكنولوجي ـ الهيئة القومية للإنتاج الحربي</div>' +
      '<div style="text-align:center;font-weight:900;font-size:25px;margin-top:18px">بأن / <span style="font-family:Amiri,serif;font-weight:700;font-size:34px;color:#9b2f2f">' + esc(d.name) + '</span></div>' +
      '<div style="text-align:center;font-weight:900;font-size:29px;margin-top:12px">اجتاز(ت) بنجاح البرنامج التدريبي</div>' +
      '<div style="text-align:center;font-weight:800;font-size:28px;margin-top:8px;color:#9b2f2f">« ' + esc(d.program) + ' »</div>' +
      (d.days ? '<div style="text-align:center;font-weight:900;font-size:23px;margin-top:12px">الذي تم عقده لمدة (' + arNum(d.days) + ') يوم</div>' : '') +
      (d.from || d.to ? '<div style="text-align:center;font-weight:900;font-size:22px;margin-top:8px">خلال الفترة من <span style="color:#9b2f2f">' + dAr(d.from) + '</span> إلى <span style="color:#9b2f2f">' + dAr(d.to) + '</span></div>' : '') +
      (d.grade ? '<div style="text-align:center;font-weight:900;font-size:22px;margin-top:12px">بتقدير: <span style="color:#178a2f">' + esc(d.grade) + '</span></div>' : '');
  } else {
    body =
      '<div style="text-align:center;font-family:Anton,Impact,sans-serif;font-size:60px;line-height:1.1;color:#1a1aa8;letter-spacing:1px">CERTIFICATE</div>' + orn +
      '<div style="text-align:center;margin-top:6px"><img src="' + A.cap + '" style="height:100px"></div>' +
      '<div style="text-align:center;font-family:\'Great Vibes\',cursive;font-size:42px;color:#8B6914;margin-top:18px">This is to certify that</div>' +
      '<div style="text-align:center;font-family:Tinos,\'Times New Roman\',serif;font-weight:700;font-size:34px;color:#c41e1e;margin-top:12px">' + esc(d.name) + '</div>' +
      '<div style="text-align:center;font-family:Tinos,\'Times New Roman\',serif;font-weight:700;font-size:29px;margin-top:16px">Has Successfully Completed</div>' +
      '<div style="text-align:center;font-family:Tinos,\'Times New Roman\',serif;font-weight:700;font-size:27px;margin-top:10px">A Training Course</div>' +
      '<div style="text-align:center;font-family:Tinos,\'Times New Roman\',serif;font-weight:700;font-size:31px;color:#9b4a4a;margin-top:12px">' + esc(d.program) + '</div>' +
      (d.from || d.to ? '<div style="text-align:center;font-family:Tinos,\'Times New Roman\',serif;font-weight:700;font-size:23px;color:#1a1a8a;margin-top:14px">' + dEn(d.from) + ' – ' + dEn(d.to) + (d.days ? ' (' + d.days + (d.days == 1 ? ' day)' : ' days)') : '') + '</div>' : '') +
      (d.grade ? '<div style="text-align:center;font-family:Tinos,\'Times New Roman\',serif;font-weight:700;font-size:22px;margin-top:10px">Grade: <span style="color:#178a2f">' + esc(GRADE_EN[d.grade] || d.grade) + '</span></div>' : '');
  }
  var sign = en
    ? '<div style="text-align:center"><div style="border-top:2px solid #333;width:230px;margin:0 auto 6px"></div><div style="font-weight:700;font-size:22px">Dr. Ahmed Abd-Alwahab</div><div style="font-weight:700;font-size:20px;color:#16213E">Chairman &amp; CEO</div></div>'
    : '<div style="text-align:center;font-weight:900;font-size:18px;line-height:1.9">يعتمد،،،<br>(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)<br>رئيس مجلس إدارة<br>مركز التميز العلمي والتكنولوجي</div>';
  w.innerHTML =
    '<div style="border:4px double #1a2a8a;height:100%;box-sizing:border-box;padding:22px 30px 20px;display:flex;flex-direction:column">' +
      '<div style="display:flex;justify-content:space-between;align-items:center">' + logos + '</div>' +
      '<div style="flex:1;display:flex;flex-direction:column;justify-content:center">' + body + '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-end;' + (en ? '' : '') + '">' + (en ? qr + sign : qr + sign) + '</div>' +
      (d.issued ? '<div style="text-align:center;font-size:11px;color:#8a93a6;margin-top:6px">' + (en ? 'Issued ' + dEn(d.issued) : 'تاريخ الإصدار ' + dAr(d.issued)) + '</div>' : '') +
    '</div>';
  return w;
}
window.__stceCert = { build: build, qrSvg: qrSvg, assets: A };
})();
