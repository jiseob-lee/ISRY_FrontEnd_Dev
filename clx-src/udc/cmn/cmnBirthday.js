/************************************************
 * cmnBirthday.js
 * Created at 2022. 12. 22. 오후 4:00:55.
 *
 * @author You Minsang
 ************************************************/

var msFiledLabel = "생년월일";

var vsToday = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsCurrentYear = moment().subtract(0, "months").format("YYYY"); // 올해연도(YYYY)
var vsCurrentMonth = moment().subtract(0, "months").format("MM"); // 올해월(MM)
var vsCurrentDay = moment().subtract(0, "months").format("DD"); // 오늘일자(DD)

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
    return "";
};

/**
 * @param {String} today  YYYYMMDD 오늘일자 문자 입력
 * 만나이 구하기
 */
function ageChk_fn(today) {
    
    // 2022-10-27 YOO.CHI.HOON 만나이 구하기 (보호자생년월일 추가시 추가요청 , 생년월일 옆 만나이 기재 희망)
    if (ValueUtil.isNull(today)) return false;
    
    var getLen = ValueUtil.getLength(today);
    if (getLen != 8) return false;
    
    var chgNum = ValueUtil.fixNumber(today);
    var boNum = ValueUtil.isNumber(chgNum);
    if (boNum == false) return false;
    
    var iToday = ValueUtil.fixNumber(today); /* 입력한 오늘일자*/
    var year = today.substring(0, 4); /* 입력한 오늘일자*/
    var month = today.substring(4, 6); /* 입력한 오늘일자*/
    var day = today.substring(6, 8); /* 입력한 오늘일자*/
    
    // 연도정보 차이
    var iCurrentYear = ValueUtil.fixNumber(vsCurrentYear);
    var iBrthYmd = ValueUtil.fixNumber(year);
    var age = iCurrentYear - iBrthYmd;
    
    // 월정보 차이
    var iCurrentMonth = ValueUtil.fixNumber(vsCurrentMonth);
    var iMonth = ValueUtil.fixNumber(month);
    var m = iCurrentMonth - iMonth;
    
    // 일정보차이
    var iCurrentDay = ValueUtil.fixNumber(vsCurrentDay);
    var iDay = ValueUtil.fixNumber(day);
    
    // 생일지난경우  or 동월달인경우 
    if (m < 0 || (m === 0 && iCurrentDay < iDay)) {
        age--;
    }
    
    return age;
}

/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw(e) {
    var group = e.control;
    
    var host = app.getHost();
    var vcDtiBirthDay = app.lookup("dtiBirthDay");
    var vsBirghDate = app.getAppProperty("birthDate");
    var voContLot = app.getContainer().getLayout();
    
    if (host.readOnly) {
        voContLot.setColumnVisible(0, false);
        voContLot.setColumnVisible(1, true);
    } else {
        voContLot.setColumnVisible(0, true);
        voContLot.setColumnVisible(1, false);
    }
    
    msFiledLabel = host.fieldLabel;
    
    if (!ValueUtil.isNull(msFiledLabel)) {
        vcDtiBirthDay.fieldLabel = msFiledLabel;
    }
    
    var vbRequired = app.getAppProperty("required");
    
    if (vbRequired) {
        vcDtiBirthDay.userAttr("required", "Y");
    } else {
        vcDtiBirthDay.userAttr("required", "");
    }
    
    var grpGroupLot = app.getContainer().getLayout();
    
    if (!ValueUtil.isNull(vsBirghDate) && vsBirghDate != "19000101") {
        // 대상자출생년월일
        // 만나이
        var age = ageChk_fn(vsBirghDate);
        
        if (age < 0) {
            age = 0;
        }        
        grpGroupLot.setColumnVisible(2, true);
        app.setAppProperty("age", age);
        
    } else {
        grpGroupLot.setColumnVisible(2, false);
        app.setAppProperty("age", null);
    }
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e) {
    
    app.getContainer().redraw();
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
    
    /*현재일자 이후로 선택되지 못하게 막음*/
    app.lookup("dtiBirthDay").maxDate = moment().toDate();
}