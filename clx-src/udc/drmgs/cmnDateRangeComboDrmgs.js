/************************************************
 * cmnDateCombo.js
 * Created at 2022. 6. 24. 오후 5:25:27.
 *
 * @author Youminsang
 ************************************************/

//=================================================================================
// [Object Setting]
//=================================================================================
var util = createCommonUtil();
var msDateType = "YEAR";
var msYear = moment().format("YYYY"); // default : 현재 년도

// moment 주차계산시 시작일자 설정
moment.updateLocale('ko', {
    week: {
        dow: 1,
        doy: 3
    }
});
//=================================================================================
// [Function]
//=================================================================================

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
    return app.getAppProperty("value");
};

function setTerm(termCd){
    resetDate();
    msDateType = termCd;
    setDateTypeItem(termCd);
}
exports.setTerm = setTerm;
/**
 * 데이터를 초기화 합니다.
 */
function resetDate() {
    console.log("resetDate");
    var vnStartYear = app.getAppProperty("startYear");
    var vnEndYear = app.getAppProperty("endYear");
    
    if (!vnStartYear || vnStartYear == 0) vnStartYear = Number(msYear) - 2; // 현재년도 - 2년
    if (!vnEndYear || vnEndYear == 0) vnEndYear = Number(msYear); // 현재년도 
    
    /* 년도 콤보박스 아이템  구성*/
    var vcCmbYear = app.lookup("cmbYear");
    vcCmbYear.clearSelection(false);
    vcCmbYear.deleteAllItems();
    
    for (var i = vnEndYear; i >= vnStartYear; i--) {
        var voDateItem = new cpr.controls.Item(i, i);
        vcCmbYear.addItem(voDateItem);
    }
    
    /* 월 콤보박스 아이템  구성 (기본 12개월)*/
    var vcCmbMonth = app.lookup("cmbMonth");
    vcCmbMonth.clearSelection(false);
    vcCmbMonth.deleteAllItems();
    
    for (var i = 1; i <= 12; i++) {
        var voDateItem = new cpr.controls.Item(i, i);
        vcCmbMonth.addItem(voDateItem);
    }
    
    /* 일 콤보박스 아이템 구성 (기본 31일)*/
    app.lookup("dti1").value = "";
    /*
    var vcCmbDay = app.lookup("cmbDay");
    vcCmbDay.clearSelection(false);
    vcCmbDay.deleteAllItems();
    
    
    
    // 일 아이템 생성 1 ~ 해당월의 마지막 날짜    
    for (var i = 1; i <= 31; i++) {
        var voDateItem = new cpr.controls.Item(i, i);
        vcCmbDay.addItem(voDateItem);
    }
    */
    /* 이외 콤보박스 초기화*/
    app.lookup("cmbWeek").clearSelection(false);
    app.lookup("cmbHalf").clearSelection(false);
    app.lookup("cmbQuarter").clearSelection(false);
    
    /* 데이트 인풋 초기화*/
    //app.lookup("dtiStartDate").putValue("");
    //app.lookup("dtiEndDate").putValue("");
    app.setAppProperty("startDate", "");
    app.setAppProperty("endDate", "");
}
exports.resetDate = resetDate;

/**
 * Date Type에 따른 콤보박스 아이템을 생성한다.
 * @param {"YEAR" | "MONTH" | "DAY" | "WEEK" |"HALF" | "QUARTER"} psType 타입 선택
 */
function setDateTypeItem(psType) {
    var vcContainer = app.getContainer();
    var voContLot = vcContainer.getLayout();
    
    var vbShowDate = app.getAppProperty("showDateRanged");
    var vbRequired = app.getAppProperty("required");
    
    /* 컴포넌트 컨트롤 구성 */
    var vaViewColIdxs = [];
    app.lookup("cmnDaterangePicker1").enabled = false;
    if (psType == "YEAR") {
        vaViewColIdxs = [0];
    } else if (psType == "MONTH") {
        vaViewColIdxs = [0, 1];
    } else if (psType == "DAY") {
        //vaViewColIdxs = [0, 1, 2];
        vaViewColIdxs = [2];
    } else if (psType == "WEEK") {
        vaViewColIdxs = [0, 1, 3];
    } else if (psType == "HALF") {
        vaViewColIdxs = [0, 4];
    } else if (psType == "QUATER") {
        vaViewColIdxs = [0, 5];
    } else { // 기간
        //vaViewColIdxs = [6];
        app.lookup("cmnDaterangePicker1").enabled = true;
    }
    
    vaViewColIdxs.push(6);
    
    for (var i = 0; i <= 6; i++) { // 디자인상에 구성된 컬럼 0 ~ 6
        var vnIdx = vaViewColIdxs.indexOf(i);
        var childCtrl = voContLot.findControls({
            colIndex: i,
            rowIndex: 0
        });
        if (vnIdx != -1) {
            voContLot.setColumnVisible(i, true);
            
            if (vbRequired) {
                if (childCtrl[0] instanceof cpr.controls.ComboBox) {
                    childCtrl[0].userAttr("required", "Y");
                }
            }
            
        } else {
            voContLot.setColumnVisible(i, false);
            
            if (vbRequired) {
                if (childCtrl[0] instanceof cpr.controls.ComboBox) {
                    childCtrl[0].userAttr("required", "");
                }
            }
        }
    }
}

/**
 * 주차 콤보박스의 아이템을 설정합니다.
 * @param {String} psYear
 * @param {String} psMonth
 */
function setWeekItem(psYear, psMonth) {
    var vcCmbWeek = app.lookup("cmbWeek");
    var vsSearchDate = psYear + psMonth + "01";
    
    if (!ValueUtil.isNull(psMonth)) { // 월이 셋팅되었을때
        
        var vnCurrentDay = moment(vsSearchDate).day();
        
        // 매주는 월요일시작, 매달 1일이 월,화,수,목에 있으면 첫째주로 판단(국제표준)  
        var vsFirstWeekDay = moment(vsSearchDate).format("YYYYMMDD");
        
        if (vnCurrentDay == 0) {
            vsFirstWeekDay = moment(vsSearchDate).add(1, "day").format("YYYYMMDD");
        } else if (vnCurrentDay == 5) {
            vsFirstWeekDay = moment(vsSearchDate).add(3, "day").format("YYYYMMDD");
        } else if (vnCurrentDay == 6) {
            vsFirstWeekDay = moment(vsSearchDate).add(2, "day").format("YYYYMMDD");
        }
        
        var vsNextMonthDate = moment(vsSearchDate).add(1, "month");
        var vnNextMonthDay = vsNextMonthDate.day();
        var vsNextFirstWeekDay = vsNextMonthDate.format("YYYYMMDD");
        
        if (vnNextMonthDay == 0) {
            vsNextFirstWeekDay = vsNextMonthDate.add(1, "day").format("YYYYMMDD");
        } else if (vnNextMonthDay == 5) {
            vsNextFirstWeekDay = vsNextMonthDate.add(3, "day").format("YYYYMMDD");
        } else if (vnNextMonthDay == 6) {
            vsNextFirstWeekDay = vsNextMonthDate.add(2, "day").format("YYYYMMDD");
        }
        
        var vnCurrentMonthWeek = moment(vsFirstWeekDay).week();
        var vnNextMonthWeek = moment(vsNextFirstWeekDay).week();
        var vnDifWeek;
        
        if (psMonth == "12") {
            vnDifWeek = moment(vsFirstWeekDay).weeksInYear() - vnCurrentMonthWeek + 1;
        } else {
            vnDifWeek = vnNextMonthWeek - vnCurrentMonthWeek;
        }
        
        if (vnDifWeek > 4) {
            if (vcCmbWeek.getItemCount() == 4) {
                var voDateItem = new cpr.controls.Item("5주차", 5);
                vcCmbWeek.addItem(voDateItem);
            }
        } else {
            if (vcCmbWeek.getItemCount() > 4) {
                vcCmbWeek.deleteItem(4);
            }
        }
    }
}

/**
 * 주차 콤보박스의 데이터를 반환합니다.
 * @param {String} psYear
 * @param {String} psMonth
 */
function getWeekDays(psYear, psMonth) {
    var vcCmbWeek = app.lookup("cmbWeek");
    var vnSeltWeek = Number(vcCmbWeek.value);
    var vsSearchDate = psYear + psMonth + "01";
    var vnSearchWeek;
    var vsFirstWeekDay = moment(vsSearchDate).format("YYYYMMDD");
    
    var vnDay = moment(vsSearchDate).day();
    
    // 매주는 월요일시작, 매달 1일이 월,화,수,목에 있으면 첫째주로 판단(국제표준)  
    // 금(5), 토(6), 일(0)
    if (vnDay == 0) vsFirstWeekDay = moment(vsSearchDate).add(1, "day").format("YYYYMMDD");
    if (vnDay == 5) vsFirstWeekDay = moment(vsSearchDate).add(3, "day").format("YYYYMMDD");
    if (vnDay == 6) vsFirstWeekDay = moment(vsSearchDate).add(2, "day").format("YYYYMMDD");
    
    var vnMonthWeek = moment(vsFirstWeekDay).week();
    
    if (psMonth == "01") {
        vnSearchWeek = vnSeltWeek;
    } else {
        vnSearchWeek = vnMonthWeek + (vnSeltWeek - 1);
    }
    
    var startDate = moment().year(psYear).startOf("week").week(vnSearchWeek).format("YYYYMMDD"); // 해당 주차 시작일자
    var endDate = moment(startDate).add(6, "day").format("YYYYMMDD"); // 해당 주차 시작일자
    
    return {
        startDate: startDate,
        endDate: endDate
    }
}

/**
 * 설정된 기간값을 적용합니다.
 * @param {"YEAR" | "MONTH" | "DAY" | "WEEK" |"HALF" | "QUARTER"} psChangeType 변경 타입 선택
 * @param {cpr.controls.ComboBox} pcTargetCmb 적용 콤보박스
 */
function setDateRanged(psChangeType, pcTargetCmb) {
    //var vcDtiStartDate = app.lookup("dtiStartDate");
    //var vcDtiEndDate = app.lookup("dtiEndDate");
    var vcDtiStartDate = app.getAppProperty("startDate");
    var vcDtiEndDate = app.getAppProperty("endDate");
    
    var vsYear = app.lookup("cmbYear").value;
    
    // 년도가 존재하지 않을시 첫번째 년도 선택
    if (ValueUtil.isNull(vsYear)) {
        app.lookup("cmbYear").selectItem(0);
        vsYear = app.lookup("cmbYear").value;
    }
    
    var vsMonth = app.lookup("cmbMonth").value;
    //var vsDay = app.lookup("cmbDay").value;
    
    if (!ValueUtil.isNull(vsMonth)) vsMonth = ((vsMonth < 10 && vsMonth.length < 2) ? "0" : "") + vsMonth;
    //if (!ValueUtil.isNull(vsDay)) vsDay = ((vsDay < 10 && vsDay.length < 2) ? "0" : "") + vsDay;
    
    var vsAfterStartDate, vsAfterEndDate;
    var vsStartMonth = vsMonth;
    var vsEndMonth = vsMonth;
    var vsStartDay, vsEndDay;
    if (psChangeType == "YEAR") { // 년도 변경
        
        // 조회 타입이 년, 월, 일 일경우
        if (msDateType == "YEAR") {
            
            vsAfterStartDate = vsYear + "0101";
            vsAfterEndDate = vsYear + "1231";
            
        } else if (msDateType == "MONTH") {
            
            if (ValueUtil.isNull(vsMonth)) return false;
            
            vsStartDay = "01";
            vsEndDay = moment(vsYear + vsMonth + "01").endOf("month").format("D");
            
            vsAfterStartDate = vsYear + vsStartMonth + vsStartDay;
            vsAfterEndDate = vsYear + vsEndMonth + vsEndDay;
            
        } else if (msDateType == "DAY") {
            /*
            if (ValueUtil.isNull(vsMonth) || ValueUtil.isNull(vsDay)) return false;
            
            vsStartDay = vsDay;
            vsEndDay = vsDay;
            
            vsAfterStartDate = vsYear + vsStartMonth + vsStartDay;
            vsAfterEndDate = vsYear + vsEndMonth + vsEndDay;
            */
        } else if (msDateType == "HALF") {
            
            var vcCmbQuater = app.lookup("cmbHalf");
            if (ValueUtil.isNull(vcCmbQuater.value)) return false;
            
            var vsStartMonthDay, vsEndMonthDay;
            
            if (!ValueUtil.isNull(vcDtiStartDate)) {
                vsStartMonthDay = vcDtiStartDate.substr(4, 4);
            }
            
            if (!ValueUtil.isNull(vcDtiEndDate)) {
                vsEndMonthDay = vcDtiEndDate.substr(4, 4);
            }
            
            vsAfterStartDate = vsYear + vsStartMonthDay;
            vsAfterEndDate = vsYear + vsEndMonthDay;
            
        } else if (msDateType == "QUARTER") {
            var vcCmbQuater = app.lookup("cmbQuarter");
            if (ValueUtil.isNull(vcCmbQuater.value)) return false;
            
            var vsStartMonthDay, vsEndMonthDay;
            
            if (!ValueUtil.isNull(vcDtiStartDate)) {
                vsStartMonthDay = vcDtiStartDate.substr(4, 4);
            }
            
            if (!ValueUtil.isNull(vcDtiEndDate)) {
                vsEndMonthDay = vcDtiEndDate.substr(4, 4);
            }
            
            vsAfterStartDate = vsYear + vsStartMonthDay;
            vsAfterEndDate = vsYear + vsEndMonthDay;
            
        } else if (msDateType == "WEEK") { // 주 일때
            var vcCmbWeek = app.lookup("cmbWeek");
            
            if (ValueUtil.isNull(vsMonth) || ValueUtil.isNull(vcCmbWeek.value)) return false;
            
            setWeekItem(vsYear, vsMonth);
            
            var voDates = getWeekDays(vsYear, vsMonth);
            
            vsAfterStartDate = voDates.startDate;
            vsAfterEndDate = voDates.endDate;
        }
        
    } else if (psChangeType == "MONTH") {
        
        // 조회 타입이 년, 월, 일 일경우
        if (msDateType == "MONTH") {
            vsStartDay = "01";
            vsEndDay = moment(vsYear + vsMonth + "01").endOf("month").format("D");
            
            vsAfterStartDate = vsYear + vsStartMonth + vsStartDay;
            vsAfterEndDate = vsYear + vsEndMonth + vsEndDay;
            
        } else if (msDateType == "DAY") {
            /*
            if (ValueUtil.isNull(vsDay)) return false;
            
            vsStartDay = vsDay;
            vsEndDay = vsDay;
            
            vsAfterStartDate = vsYear + vsStartMonth + vsStartDay;
            vsAfterEndDate = vsYear + vsEndMonth + vsEndDay;
            */
        } else if (msDateType == "WEEK") {
            var vcCmbWeek = app.lookup("cmbWeek");
            
            if (ValueUtil.isNull(vcCmbWeek.value)) return false;
            
            var voWeekDates = getWeekDays(vsYear, vsMonth);
            
            vsAfterStartDate = voWeekDates.startDate;
            vsAfterEndDate = voWeekDates.endDate;
        }
        
    } else if (psChangeType == "DAY") {
        
        //vsStartDay = vsDay;
        //vsEndDay = vsDay;
        
        //vsAfterStartDate = vsYear + vsStartMonth + vsStartDay;
        //vsAfterEndDate = vsYear + vsEndMonth + vsEndDay;
        vsAfterStartDate = app.lookup("dti1").value;
        vsAfterEndDate = app.lookup("dti1").value;
    } else if (psChangeType == "WEEK") {
        
        var voWeekDatas = getWeekDays(vsYear, vsMonth);
        
        vsAfterStartDate = voWeekDatas.startDate;
        vsAfterEndDate = voWeekDatas.endDate;
        
    } else if (psChangeType == "HALF") {
        var vcCmbQtr = app.lookup("cmbHalf");
        var vsCmbHalfNewVal = vcCmbQtr.value;
        var vsStartMonthDay, vsEndMonthDay;
        
        if (vsCmbHalfNewVal == "1") { // 상반기
            vsStartMonthDay = "0101";
            vsEndMonthDay = "0630";
        } else { //하반기
            vsStartMonthDay = "0701";
            vsEndMonthDay = "1231";
        }
        
        vsAfterStartDate = vsYear + vsStartMonthDay;
        vsAfterEndDate = vsYear + vsEndMonthDay;
    } else { // 분기
        var vcCmbQtr = app.lookup("cmbQuarter");
        var vsCmbQtrNewVal = vcCmbQtr.value;
        var vsStartMonthDay, vsEndMonthDay;
        
        if (vsCmbQtrNewVal == "1") { // 1분기
            vsStartMonthDay = "0101";
            vsEndMonthDay = "0331";
        } else if (vsCmbQtrNewVal == "2") { // 2분기
            vsStartMonthDay = "0401";
            vsEndMonthDay = "0630";
        } else if (vsCmbQtrNewVal == "3") { // 3분기
            vsStartMonthDay = "0701";
            vsEndMonthDay = "0930";
        } else { // 4분기
            vsStartMonthDay = "1001";
            vsEndMonthDay = "1231";
        }
        
        vsAfterStartDate = vsYear + vsStartMonthDay;
        vsAfterEndDate = vsYear + vsEndMonthDay;
    }
    app.setAppProperty("startDate", vsAfterStartDate);
    app.setAppProperty("endDate", vsAfterEndDate);
    util.Control.redraw(app, "cmnDaterangePicker1");
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    
    if (e.property === "dateType") {
        //msDateType = e.newValue;
        
        app.getContainer().redraw();
    }
}

/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw( /* cpr.events.CUIEvent */ e) {
    console.log("onBodyBeforeDraw");
    var host = app.getHost();
    
    // 초기화
    //resetDate();
    
    // 컴포넌트 구성
    //setDateTypeItem(msDateType);
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDtiEndDateValueChange(e) {
    var dtiEndDate = e.control;
    //var vcDtiStartDate = app.lookup("dtiStartDate");
    var vcDtiStartDate = app.getAppProperty("startDate");
    app.setAppProperty("startDate", app.lookup("dti1").value);
    var event = new cpr.events.CAppEvent("date-value-change");
    event.userData = {
        startDate: vcDtiStartDate,
        endDate: e.newValue
    }
    app.dispatchEvent(event);
}

/*
 * 년도 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbDateSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    
    setDateRanged("YEAR");
    
    var event = new cpr.events.CAppEvent("cmb-selection-change");
    event.userData = {
        cmbType: "YEAR",
        oldSelection: e.oldSelection,
        newSelection: e.newSelection
    }
    app.dispatchEvent(event);
    
}

/*
 * 월 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbMonthSelectionChange2(e) {
    var cmbMonth = e.control;
    
    var vsYear = app.lookup("cmbYear").value;
    
    if (ValueUtil.isNull(vsYear)) {
        app.lookup("cmbYear").selectItem(0, false);
        vsYear = app.lookup("cmbYear").value;
    }
    
    var vsMonth = e.newSelection[0].value;
    vsMonth = ((vsMonth < 10 && vsMonth.length < 2) ? "0" : "") + vsMonth;
    
    if (msDateType == "DAY") {
        /* 일 콤보박스 아이템 구성*/
        /*
        var vcCmbDay = app.lookup("cmbDay");
        var vsBeforeDay = vcCmbDay.value;
        var vbLastDay = false;
        
        var vsOldLastDayOfMonth = "31"; // 최초 생성시 31일로 생성
        
        if (e.oldSelection.length > 0) { // 이전 선택한 월이 있을경우
            
            var vsOldMonth = e.oldSelection[0].value;
            vsOldMonth = ((vsOldMonth < 10 && vsOldMonth.length < 2) ? "0" : "") + vsOldMonth;
            vsOldLastDayOfMonth = moment(vsYear + vsOldMonth + "01").endOf("month").format("D");
        }
        
        var vsNewLastDayOfMonth = moment(vsYear + vsMonth + "01").endOf("month").format("D");
        
        // 표현된 월과 현재 선택한 월의 마지막 일자가 다를경우
        if (vsOldLastDayOfMonth != vsNewLastDayOfMonth) {
            
            var vnDiffDay = Number(vsOldLastDayOfMonth) - Number(vsNewLastDayOfMonth);
            
            if (vnDiffDay > 0) {
                for (var i = 0; i < vnDiffDay; i++) {
                    var vnDayItemCnt = vcCmbDay.getItemCount();
                    vcCmbDay.deleteItem(vnDayItemCnt - 1);
                }
            } else {
                var vnDayItemCnt2 = vcCmbDay.getItemCount();
                
                for (var i = 1; i <= Math.abs(vnDiffDay); i++) {
                    var voDateItem2 = new cpr.controls.Item(vnDayItemCnt2 + i, vnDayItemCnt2 + i);
                    vcCmbDay.addItem(voDateItem2);
                }
            }
            
            // 기존 일자가 변경된 최대일자보다 클 경우
            if (Number(vsBeforeDay) > Number(vsNewLastDayOfMonth)) {
                vcCmbDay.selectItem(vcCmbDay.getItemCount() - 1);
            }
        }
        */
    } else if (msDateType == "WEEK") {
        setWeekItem(vsYear, vsMonth);
    }
    
    setDateRanged("MONTH");
    
    var event = new cpr.events.CAppEvent("cmb-selection-change");
    event.userData = {
        cmbType: "MONTH",
        oldSelection: e.oldSelection,
        newSelection: e.newSelection
    }
    app.dispatchEvent(event);
}

/*
 * 일자 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbDaySelectionChange(e) {
    /*
    var cmbDay = e.control;
    
    var vsMonth = app.lookup("cmbMonth").value;
    
    if (ValueUtil.isNull(vsMonth)) {
        app.lookup("cmbMonth").selectItem(0, false);
    }
    
    setDateRanged("DAY");
    
    var event = new cpr.events.CAppEvent("cmb-selection-change");
    event.userData = {
        cmbType: "DAY",
        oldSelection: e.oldSelection,
        newSelection: e.newSelection
    }
    app.dispatchEvent(event);
    */
}

/*
 * 주차 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbWeekSelectionChange(e) {
    var cmbWeek = e.control;
    
    var vsMonth = app.lookup("cmbMonth").value;
    
    if (ValueUtil.isNull(vsMonth)) {
        app.lookup("cmbMonth").selectItem(0, false);
    }
    
    setDateRanged("WEEK");
    
    var event = new cpr.events.CAppEvent("cmb-selection-change");
    event.userData = {
        cmbType: "WEEK",
        oldSelection: e.oldSelection,
        newSelection: e.newSelection
    }
    app.dispatchEvent(event);
}

/*
 * 반기 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbHalfSelectionChange(e) {
    var cmbHalf = e.control;
    
    setDateRanged("HALF");
    
    var event = new cpr.events.CAppEvent("cmb-selection-change");
    event.userData = {
        cmbType: "HALF",
        oldSelection: e.oldSelection,
        newSelection: e.newSelection
    }
    app.dispatchEvent(event);
}

/*
 * 분기 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbQuarterSelectionChange(e) {
    var cmbQuarter = e.control;
    
    setDateRanged("QUARTER");
    
    var event = new cpr.events.CAppEvent("cmb-selection-change");
    event.userData = {
        cmbType: "QUARTER",
        oldSelection: e.oldSelection,
        newSelection: e.newSelection
    }
    app.dispatchEvent(event);
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbYearBeforeSelectionChange(e) {
    var cmbYear = e.control;
    
    var event = new cpr.events.CAppEvent("before-cmb-selection-change");
    event.userData = {
        cmbType: "YEAR",
        oldSelection: e.oldSelection,
        newSelection: e.newSelection
    }
    var success = app.dispatchEvent(event);
    
    if (!success) e.preventDefault();
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbMonthBeforeSelectionChange(e) {
    var cmbMonth = e.control;
    
    var event = new cpr.events.CAppEvent("before-cmb-selection-change");
    event.userData = {
        cmbType: "MONTH",
        oldSelection: e.oldSelection,
        newSelection: e.newSelection
    }
    var success = app.dispatchEvent(event);
    
    if (!success) e.preventDefault();
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbDayBeforeSelectionChange(e) {
    var cmbDay = e.control;
    
    var event = new cpr.events.CAppEvent("before-cmb-selection-change");
    event.userData = {
        cmbType: "DAY",
        oldSelection: e.oldSelection,
        newSelection: e.newSelection
    }
    var success = app.dispatchEvent(event);
    
    if (!success) e.preventDefault();
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbWeekBeforeSelectionChange(e) {
    var cmbWeek = e.control;
    
    var event = new cpr.events.CAppEvent("before-cmb-selection-change");
    event.userData = {
        cmbType: "WEEK",
        oldSelection: e.oldSelection,
        newSelection: e.newSelection
    }
    var success = app.dispatchEvent(event);
    
    if (!success) e.preventDefault();
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbHalfBeforeSelectionChange(e) {
    var cmbHalf = e.control;
    
    var event = new cpr.events.CAppEvent("before-cmb-selection-change");
    event.userData = {
        cmbType: "HALF",
        oldSelection: e.oldSelection,
        newSelection: e.newSelection
    }
    var success = app.dispatchEvent(event);
    
    if (!success) e.preventDefault();
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbQuarterBeforeSelectionChange(e) {
    var cmbQuarter = e.control;
    
    var event = new cpr.events.CAppEvent("before-cmb-selection-change");
    event.userData = {
        cmbType: "QUARTER",
        oldSelection: e.oldSelection,
        newSelection: e.newSelection
    }
    var success = app.dispatchEvent(event);
    
    if (!success) e.preventDefault();
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti1ValueChange(e){
    var dti1 = e.control;
    app.setAppProperty("startDate", app.lookup("dti1").value);
    app.setAppProperty("endDate", app.lookup("dti1").value);
    
    util.Control.redraw(app, "cmnDaterangePicker1");
}
