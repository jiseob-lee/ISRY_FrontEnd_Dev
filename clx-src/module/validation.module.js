/************************************************
 * validation.module.js
 *  
 * validation 체크 모듈(형식에 맞는 문자열 체크)
 * version 1.0 You Minsang
 ************************************************/

// 의존 모듈 선언.
module.depends("module/common");

/**
 * 필수일경우 css class명  ",(콤마)로 분리하며 처음과 마지막에 콤마가 꼭있어야 합니다. "
 */
var M_REQUIRED_STYLE = ",require,";

/**
 * @class 공통 Validation 클래스
 */
Validator = function(appKit) {
    /** @type AppKit */
    this._appKit = appKit;
};

/**
 * 해당 값이 'E-mail' 유형인지 여부를 반환한다.
 * @param {String} value  값  문자열
 * @return {Boolean} true/false
 */
Validator.prototype.isEmail = function(value) {
    if (!value) return true;
    
    if (/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(value)) {
        return true;
    }
    
    return false;
}

/**
 * 해당 값이 'URL' 형식에 맞는 문자열인지 여부를 반환한다.
 * @param {String} value  값  문자열
 * @return {Boolean} true/false
 */
Validator.prototype.isURL = function(value) {
    if (!value) return true;
    
    // w3resource.com
    var regexp = /^(?:(?:https?|ftp):\/\/)?(?:(?!(?:10|127)(?:\.\d{1,3}){3})(?!(?:169\.254|192\.168)(?:\.\d{1,3}){2})(?!172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}(?:\.(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-4]))|(?:(?:[a-z\u00a1-\uffff0-9]-*)*[a-z\u00a1-\uffff0-9]+)(?:\.(?:[a-z\u00a1-\uffff0-9]-*)*[a-z\u00a1-\uffff0-9]+)*(?:\.(?:[a-z\u00a1-\uffff]{2,})))(?::\d{2,5})?(?:\/\S*)?$/;
    if (regexp.test(value)) {
        return true;
    }
    
    return false;
}

/**
 * 해당 값이 '주민등록번호'와 '외국인등록증번호' 형식에 맞는지 여부를 반환한다.<br>
 * 주민등록번호 체크 (전자정부프레임워크 : http://www.egovframe.go.kr/wiki/doku.php?id=egovframework:rte:ptl:validation:add_rules_in_commons_validator)
 * @param {String} rn  번호 값  문자열
 * @param {String} type  주민등록번호 : rrn, 외국인등록증번호 : frn 
 * @return {Boolean} true/false
 */
Validator.prototype.isSSN = function(rn, type) {

    rn = rn.split("-").join('');
    if ( rn.length !== 13 ) {
        return false;
    }
 
    var checkSum = 0;
    for (var i=0; i < 12; i++) {
        checkSum += ((rn.substr(i,1)>>0)*((i%8)+2));
    }
 
    var rrnMatch = (11 - (checkSum % 11)) % 10 == rn.substr(12, 1);
    var frnMatch = (13 - (checkSum % 11)) % 10 == rn.substr(12, 1);
 
    if ( type === 'rrn' ) {
        return rrnMatch;
    } else if ( type === 'frn' ) {
        return frnMatch;
    } else {
        return rrnMatch || frnMatch;
    }
    
}

/**
 * 해당 값이 '주민등록번호' 형식에 맞는지 여부를 반환한다.<br>
 * 주민등록번호 체크 (전자정부프레임워크 : http://www.egovframe.go.kr/wiki/doku.php?id=egovframework:rte:ptl:validation:add_rules_in_commons_validator)
 * @param {String} value  값  문자열
 * @return {Boolean} true/false
 */
Validator.prototype.isSSNOnly = function(value) {
    if (!value) return true;
    value = value.replace(/[\-]/g, "");
    
    var fmt = /^\d{6}[1234]\d{6}$/;
    if (!fmt.test(value)) {
        return false;
    }
    
    var birthYear = (value.charAt(7) <= "2") ? "19" : "20";
    birthYear += value.substr(0, 2);
    var birthMonth = value.substr(2, 2) - 1;
    var birthDate = value.substr(4, 2);
    var birth = new Date(birthYear, birthMonth, birthDate);
    
    if (birth.getYear() % 100 != value.substr(0, 2) ||
        birth.getMonth() != birthMonth ||
        birth.getDate() != birthDate) {
        return false;
    }
    
    var arrDivide = [2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, 5];
    var checkdigit = 0;
    for (var i = 0; i < value.length - 1; i++) {
        checkdigit += parseInt(value.charAt(i)) * parseInt(arrDivide[i]);
    }
    checkdigit = (11 - (checkdigit % 11)) % 10;
    if (checkdigit != value.charAt(12)) {
        return false;
    } else {
        return true;
    }
}

/**
 * 해당 값이 일반 '전화번호' 형식에 맞는 문자열인지 여부를 반환한다.
 * @param {String} value 값  문자열
 * @return {Boolean} true/false
 */
Validator.prototype.isTelNo = function(value) {
    if (!value) return true;
    
    if (/^\d{2,3}[\)\-\. ]?\d{3,4}[\-\. ]?\d{4}$/.test(value)) {
        return true;
    } else if (/^\d{4}[\-\. ]?\d{4}$/.test(value)) {
        return true;
    }
    
    return false;
}

/**
 * 해당 값이 '핸드폰번호' 형식에 맞는 문자열인지 여부를 반환한다.
 * @param {String} value  값  문자열
 * @return {Boolean} true/false
 */
Validator.prototype.isTelMobile = function(value) {
    if (!value) return true;
    if (/^01([0|1|6|7|8|9]?)[\-\. ]?([0-9]{3,4})[\-\. ]?([0-9]{4})$/.test(value)) {
        return true;
    }
    
    return false;
}

/**
 * 해당 값이 'function' 유형인지 여부를 반환한다.
 * @param {Function} poFunc  
 * @return {Boolean} true/false
 */
Validator.prototype.isFunc = function(poFunc) {
    if (poFunc != null && (typeof poFunc == "function")) {
        return true;
    } else return false;
}

/**
 * 유효성 체크
 * @param {cpr.controls.UIControl} ctrl
 * @param {String} ctrlValue
 * @param {cpr.controls.UIControl} poParentCtl
 * @param {Number} pnIdx
 * @param {Number} pnCellIdx
 * @param {Boolean} isMsgAlert validation 메시지 출력 여부
 */
Validator.prototype.validate = function(ctrl, ctrlValue, poParentCtl, pnIdx, pnCellIdx, poRow, isMsgAlert) {
    if (!ctrl) return true;
    if (ctrl.type == "output" || ctrl.type == "img" || ctrl.type == "button") return true;
    
    isMsgAlert = isMsgAlert == null ? true : isMsgAlert;
    
    //바인딩 및 헤더컬럼으로 수정 필요
    var vsFieldLabel = ctrl.fieldLabel;
    if (ValueUtil.isNull(vsFieldLabel) && ctrl.getHost) {
        vsFieldLabel = ctrl.getHost().fieldLabel;
    }
    
    function getGridFieldLabel(poParentCtl, psFieldLabel) {
        if (poParentCtl instanceof cpr.controls.Grid) {
            var vcDetailCtl = poParentCtl.detail.getColumn(pnCellIdx);
            
            var vaHeaderCtl = poParentCtl.header.getColumnByColIndex(vcDetailCtl.colIndex, vcDetailCtl.colSpan);
            if (vaHeaderCtl.length > 0) {
                var vcHeaderCtl = vaHeaderCtl[0];
                if (vcHeaderCtl) {
                    psFieldLabel = vcHeaderCtl.getText();
                }
            }
        }
        return psFieldLabel;
    }
    
    var _appKit = this._appKit;
    
    function parentValidMsg(psMsg, poParentCtl, pnIdx, ctrl) {
        //그리드 내 컨트롤
        if (poParentCtl instanceof cpr.controls.Grid) {
            var vsMsg = _appKit.Msg.getMsg("WRN-M002", [poParentCtl.fieldLabel, Number(pnIdx) + 1]);
            psMsg = vsMsg + " " + psMsg;
        }
        if (isMsgAlert) {
            var _app = poParentCtl ? poParentCtl.getAppInstance() : ctrl.getAppInstance();
            _appKit.Msg.alert(_app, psMsg, "WARNING", null, null, ctrl);
            
        }
    }
    
    // 필수 입력 체크
    {
        var notnull = "";
        if (poParentCtl instanceof cpr.controls.Grid && ctrl instanceof cpr.controls.UDCBase) {
            notnull = ctrl.getAppProperty("required") === true || ctrl.getAppProperty("required") === "Y" ? "Y" : "";
        } else {
            notnull = ctrl.userAttr("required");
            
            //kimjj append 2021-09-03
            //해당 controle or label(output)에 requerd class를 통한 필수 체크 
            //<-----------------------------------------------------------
            
            var vsLableId = ctrl.fieldLabel;
            var voCtrlLabelobj = ctrl.getAppInstance().lookup(vsLableId);
            
            if (!!voCtrlLabelobj) {
                var vsaLabelStyleNm = voCtrlLabelobj.style.getClasses();
                vsaLabelStyleNm.forEach(function(vsStyleNm) {
                    if (M_REQUIRED_STYLE.indexOf("," + vsStyleNm + ",") > -1) {
                        notnull = "Y";
                    }
                });
            }
            
            var vsaStyleNm = ctrl.style.getClasses();
            vsaStyleNm.forEach(function(vsStyleNm) {
                if (M_REQUIRED_STYLE.indexOf("," + vsStyleNm + ",") > -1) {
                    notnull = "Y";
                }
            });
            
            //-----------------------------------------------------------> 
            
        }
        if (notnull === "Y") {
            if (ctrlValue == null || new String(ctrlValue) == "") {
                vsFieldLabel = getGridFieldLabel(poParentCtl, vsFieldLabel);
                //{0}은(는) 필수 입력 항목입니다.
                var vsMsg = this._appKit.Msg.getMsg("WRN-M001", [vsFieldLabel]);
                parentValidMsg(vsMsg, poParentCtl, pnIdx, ctrl);
                
                return false;
            }
        }
    }
    
    // 지정된 컬럼중 하나 이상 필수 입력 체크
    // 그리드일경우 columnname, 그룹 및 일반컨트롤일 경우 id
    {
        var xorNull = ctrl.userAttr("xorRequired");
        if (xorNull) {
            var vaXorNull = ValueUtil.split(xorNull.replace(/\[|\]/g, ""), ",");
            var vsName = "";
            //그리드 내 컨트롤
            
            var vbStatus = false;
            if (poParentCtl instanceof cpr.controls.Grid) {
                for (var j = 0; j < vaXorNull.length; j++) {
                    var vsValue = poRow != null ? poRow.getValue(vaXorNull[j]) : poParentCtl.getCellValue(pnIdx, vaXorNull[j]);
                    if (!ValueUtil.isNull(vsValue)) {
                        vbStatus = true;
                        break;
                    }
                    var vaDetailCell = poParentCtl.detail.getColumnByName(vaXorNull[j]);
                    vaDetailCell.some(function(vcCell) {
                        var vcHeaderCtl = poParentCtl.header.getColumn(vcCell.colIndex).control;
                        if (vcHeaderCtl)
                            vsName += vcHeaderCtl.getText() + " ,";
                        //vsName += vcCell.control.userattr("name") + " ,";
                    });
                }
                if (!vbStatus) {
                    //{0}중 하나는 필수 입력 항목입니다.
                    var vsMsg = this._appKit.Msg.getMsg("WRN-M003", [vsName.substring(0, vsName.length - 1)]);
                    parentValidMsg(vsMsg, poParentCtl, pnIdx, ctrl);
                    return false;
                }
            } else {
                for (var j = 0; j < vaXorNull.length; j++) {
                    var vcCtl = ctrl.getAppInstance().lookup(vaXorNull[j]);
                    var vsValue = vcCtl.value;
                    if (!ValueUtil.isNull(vsValue)) {
                        vbStatus = true;
                        break;
                    }
                    vsName += vcCtl.fieldLabel + " ,";
                }
                
                if (!vbStatus) {
                    //{0}중 하나는 필수 입력 항목입니다.
                    var vsMsg = this._appKit.Msg.getMsg("WRN-M003", [vsName.substring(0, vsName.length - 1)]);
                    parentValidMsg(vsMsg, poParentCtl, pnIdx, ctrl);
                    return false;
                }
            }
        }
    }
    
    // 나머지 항목은 값이 있을 때만 체크
    if (ctrlValue == null || ctrlValue == "") return true;
    
    // type check
    {
        var type = ctrl.userAttr("columnType");
        if (type) {
            var isChk = true;
            if (type == "email") {
                isChk = this.isEmail(ctrlValue);
            } else if (type == "ssn") {
                isChk = this.isSSN(ctrlValue);
            } else if (type == "bizno") {
                isChk = this.isBizCSN(ctrlValue);
            } else if (type == "phone") {
                isChk = this.isTelMobile(ctrlValue);
            } else if (type == "tel") {
                isChk = this.isTelNo(ctrlValue);
            } else if (type == "url") {
                isChk = this.isURL(ctrlValue);
            }
            if (isChk == false) {
                vsFieldLabel = getGridFieldLabel(poParentCtl, vsFieldLabel);
                //{0}은(는) 유효하지 않은 형식입니다.
                var vsMsg = this._appKit.Msg.getMsg("WRN-M004", [vsFieldLabel]);
                parentValidMsg(vsMsg, poParentCtl, pnIdx, ctrl);
                return false;
            }
        }
    }
    
    // minlength
    {
        var minlength = ctrl.userAttr("minlength");
        if (minlength) {
            var minlengthNum = Number(minlength);
            var length = ValueUtil.getLength(ctrlValue, ctrl.lengthUnit);
            if (length < minlength) {
                vsFieldLabel = getGridFieldLabel(poParentCtl, vsFieldLabel);
                //{0}은(는) {1}자 이상으로 입력하십시오.
                var vsMsg = this._appKit.Msg.getMsg("WRN-M005", [vsFieldLabel, minlength]);
                parentValidMsg(vsMsg, poParentCtl, pnIdx, ctrl);
                return false;
            }
        }
    }
    
    // fixlength
    {
        var fixlength = ctrl.userAttr("fixlength");
        if (fixlength) {
            var fixlength = Number(fixlength);
            var length = ValueUtil.getLength(ctrlValue, ctrl.lengthUnit);
            if (length != fixlength) {
                vsFieldLabel = getGridFieldLabel(poParentCtl, vsFieldLabel);
                //{0}은(는) {1} 자리수만큼 입력하십시오.
                var vsMsg = this._appKit.Msg.getMsg("WRN-M006", [vsFieldLabel, fixlength]);
                parentValidMsg(vsMsg, poParentCtl, pnIdx, ctrl);
                return false;
            }
        }
    }
    
    {
        //두 값을 비교
        //그리드 일경우 컬럼명, 일반 컨트롤일 경우 컨트롤 id
        var compare = ctrl.userAttr("compare");
        if (!ValueUtil.isNull(compare)) {
            var compareCol = compare.substring(0, compare.indexOf(","));
            var compareType = compare.substr(compare.indexOf(",") + 1).trim();
            //그리드 내 컨트롤
            var vbStatus = false;
            var vsCompareColValue;
            var vsCompareColLable;
            var value = ctrlValue;
            if (poParentCtl instanceof cpr.controls.Grid) {
                vsCompareColValue = poRow != null ? poRow.getValue(compareCol) : poParentCtl.getCellValue(pnIdx, compareCol);
                var vcDetailColumn = poParentCtl.detail.getColumnByName(compareCol)[0];
                var vaHeaderCol = poParentCtl.header.getColumnByColIndex(vcDetailColumn.colIndex, vcDetailColumn.colSpan);
                if (vaHeaderCol.length > 0) {
                    var vcHeaderCtl = vaHeaderCol[0];
                    if (vcHeaderCtl) {
                        vsCompareColLable = vcHeaderCtl.getText();
                    }
                }
            } else {
                vsCompareColValue = ctrl.getAppInstance().lookup(compareCol).value;
                vsCompareColLable = ctrl.getAppInstance().lookup(compareCol).fieldLabel
            }
            
            if (!ValueUtil.isNull(value) && !ValueUtil.isNull(vsCompareColValue)) {
                var vbReturn = false;
                if (ValueUtil.isNumber(value) && ValueUtil.isNumber(vsCompareColValue)) {
                    vbReturn = eval(value + compareType + vsCompareColValue);
                } else {
                    vbReturn = eval("'" + value + "'" + compareType + "'" + vsCompareColValue + "'");
                }
                
                if (!vbReturn) {
                    vsFieldLabel = getGridFieldLabel(poParentCtl, vsFieldLabel);
                    var vsMsg = "";
                    if (compareType == "<=" || compareType == "<") {
                        //{0}은(는) {1}보다 클 수 없습니다.
                        vsMsg = this._appKit.Msg.getMsg("WRN-M009", [vsFieldLabel, vsCompareColLable]);
                    } else if (compareType == ">=" || compareType == ">") {
                        //{0}은(는) {1}보다 작을수 없습니다.
                        vsMsg = this._appKit.Msg.getMsg("WRN-M010", [vsFieldLabel, vsCompareColLable]);
                    } else if (compareType == "==" || compareType == "=") {
                        //{0}은(는) {1}와 같아야 합니다.
                        vsMsg = this._appKit.Msg.getMsg("WRN-M011", [vsFieldLabel, vsCompareColLable]);
                    } else {
                        
                    }
                    parentValidMsg(vsMsg, poParentCtl, pnIdx, ctrl);
                    return false;
                }
            }
        }
    }
    return true;
}

/**
 * 주민번호 / 외국인등록번호 유효성을 체크합니다.
 * @param {String} rn  번호  문자열
 * @param {String} type  주민번호:rrn, 외국인등록번호인지:frn, 없으면 둘 다 체크
 * @return {Boolean} true/false
 */
Validator.prototype.checkRRNO = function(rn, type) {
    
    rn = rn.split("-").join('');
    if ( rn.length !== 13 ) {
        return false;
    }
 
    var checkSum = 0;
    for (var i=0; i < 12; i++) {
        checkSum += ((rn.substr(i,1)>>0)*((i%8)+2));
    }
 
    var rrnMatch = (11 - (checkSum % 11)) % 10 == rn.substr(12, 1);
    var frnMatch = (13 - (checkSum % 11)) % 10 == rn.substr(12, 1);
 
    if ( type === 'rrn' ) {
        return rrnMatch;
    } else if ( type === 'frn' ) {
        return frnMatch;
    } else {
        return rrnMatch || frnMatch;
    }
    
}


/**
 * 주민등록번호 유효성을 체크합니다.
 * @param {String} value  값  문자열
 * @return {Boolean} true/false
 */
Validator.prototype.checkRRNOnly = function(value) {
    
    var jumin = value.replace(/\D/g, '').split(''); // 주민등록번호를 한자리씩 쪼개서 배열에 담기
    
    if (jumin.length != 13) {
        return false;
    }
    
    var charr = [2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, 5]; // 곱해줄 숫자 배열
    
    // 1. 각 자리에 2,3,4,5,6,7,8,9,2,3,4,5 를 곱해줌. 단, 마지막 자리는 빼놓음.
    for (var i = 0; i < jumin.length - 1; i++) {
        jumin[i] = jumin[i] * charr[i];
    }
    var juminlast = jumin[jumin.length - 1]; // 주민등록번호 마지막자리 따로 빼두기
    
    // 2. 각 자리의 숫자를 모두 더함
    var sum = 0;
    for (var i = 0; i < jumin.length - 1; i++) {
        sum += jumin[i];
    }
    
    // 3. 11로 나눈 나머지 값을 구함
    sum = sum % 11;
    
    // 4. 11에서 결과값을 뺌 (단, 마지막 결과가 두자리인 경우 다시 10으로 나눈 나머지 값을 구함)
    sum = 11 - sum;
    
    if (sum > 9) {
        sum = sum % 10;
    }
    
    // 5. 결과가 주민등록번호 마지막 자리와 일치하면 유효한 주민등록번호임.
    if (sum == juminlast) {
        // 결과값과 주민등록번호 마지막 번호가 일치한다면
        // id 가 result 인 Element 에 해당 값 삽입
        //document.getElementById('result').innerHTML = '유효한 주민등록번호 입니다.';
        return true;
    } else if (sum != juminlast && juminlast != undefined) {
        // 결과값과 주민등록번호 마지막 번호가 일치하지 않는다면
        // id 가 result 인 Element 에 해당 값 삽입
        //document.getElementById('result').innerHTML = '유효하지 않은 주민등록번호 입니다.';
        return false;
    }
    
}

/**
 * 사업자등록번호 유효성을 체크합니다.
 * @param {String} value  값  문자열
 * @return {Boolean} true/false
 */
Validator.prototype.checkBRNO = function(value) {
    
    var compNo = value.replace(/[^0-9]/g, '');
    compNo = compNo.trim();
    
    var checkID = new Array(1, 3, 7, 1, 3, 7, 1, 3, 5, 1);
    var i, Sum = 0,
        c2, remander;
    
    if (compNo.length != 10) {
        return false;
    }
    
    for (i = 0; i <= 7; i++) {
        Sum += checkID[i] * compNo.charAt(i);
    }
    
    c2 = "0" + (checkID[8] * compNo.charAt(8));
    c2 = c2.substring(c2.length - 2, c2.length);
    
    Sum += Math.floor(c2.charAt(0)) + Math.floor(c2.charAt(1));
    remander = (10 - (Sum % 10)) % 10;
    
    if (Math.floor(compNo.charAt(9)) != remander) {
        return false;
    }
    
    return true;
    
}

/**
 * 법인등록번호 유효성을 체크합니다.
 * @param {String} value  값  문자열
 * @return {Boolean} true/false
 */
Validator.prototype.checkCRNO = function(value) {
    
    var corpNo = value.replace(/[^0-9]/g, '');
    corpNo = corpNo.trim();
    
    var checkID = new Array(1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2);
    var i, Sum = 0,
        c2, remander;
    
    if (corpNo.length != 13) {
        return false;
    }
    
    for (var i = 0; i < 12; i++) {
        Sum += checkID[i] * corpNo.charAt(i);
    }
    
    if ((10 - (Sum % 10)) % 10 != corpNo.charAt(12)) {
        return false;
    } else {
        return true;
    }
    
}

/**
 * 전화번호를 포매팅 합니다.
 * @param {String} value  값  문자열
 * @param {String} type  마스킹여부  숫자
 * @return {Boolean} true/false
 */
Validator.prototype.phoneFormatter = function(value, type) {
    
    if (value == null || value == "") {
        return "";
    }
    
    var regex = /[^0-9]/g; // 숫자가 아닌 문자열을 선택하는 정규식
    var num = value.replace(regex, "");
    
    var formatNum = '';
    
    try {
        
        if (num.length == 11) {
            if (type == 0) {
                formatNum = num.replace(/(\d{3})(\d{4})(\d{4})/, '$1-****-$3');
            } else {
                formatNum = num.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3');
            }
            
        } else if (num.length == 10 || num.length == 9) {
            if (num.indexOf('02') == 0) {
                if (type == 0) {
                    formatNum = num.replace(/(\d{2})(\d{3,4})(\d{4})/, '$1-****-$3');
                } else {
                    formatNum = num.replace(/(\d{2})(\d{3,4})(\d{4})/, '$1-$2-$3');
                }
            } else {
                if (type == 0) {
                    formatNum = num.replace(/(\d{3})(\d{3})(\d{4})/, '$1-***-$3');
                } else {
                    formatNum = num.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
                }
            }
            
        } else if (num.length == 8) {
            formatNum = num.replace(/(\d{4})(\d{4})/, '$1-$2');
            
        } else {
            formatNum = num;
        }
        
    } catch (e) {
        formatNum = num;
        console.log(e);
    }
    
    return formatNum;
    
}

/**
 * 이메일 주소의 유효성을 체크합니다.
 * @param {String} email  값  문자열
 * @return {Boolean} true/false
 */
Validator.prototype.emailCheck = function(email) {
    var regex = /([\w-\.]+)@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.)|(([\w-]+\.)+))([a-zA-Z]{2,4}|[0-9]{1,3})(\]?)$/;
    return (email != null && email != '' && email != 'undefined' && regex.test(email));
}

/**
 * 해당 값이 일반 '전화번호(휴대전화번호 포함)' 형식에 맞는 문자열인지 여부를 반환한다.
 * @param {String} value 값  문자열
 * @return {Boolean} true/false
 */
Validator.prototype.isAllTelNo = function(value) {
    if (!value) return true;
    
    //if (value == "1388") {
        //return true;
    //} else 
    if (/^\d{2,3}[\)\-\. ]?\d{3,4}[\-\. ]?\d{4}$/.test(value)) {
        return true;
    } else if (/^\d{4}[\-\. ]?\d{4}$/.test(value)) {
        return true;
    } else if (/^01([0|1|6|7|8|9]?)[\-\. ]?([0-9]{3,4})[\-\. ]?([0-9]{4})$/.test(value)) {
        return true;
    }
    
    return false;
}


/**
 * 입력 글자가 한글인지 여부를 판단한다.
 * @param {String} ch  값  문자열
 * @return {Boolean} true/false
 */
Validator.prototype.isHangul = function(ch) {
    
    var c = ch.charCodeAt(0);
    
    if (0x1100 <= c && c <= 0x11FF) {
        return true;
    }
    
    if (0x3130 <= c && c <= 0x318F) {
        return true;
    }
    
    if (0xAC00 <= c && c <= 0xD7A3) {
        return true;
    }
    
    return false;
}

