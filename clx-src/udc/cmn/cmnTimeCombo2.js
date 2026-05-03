/************************************************
 * cmnTimeCombo.js
 * Created at 2022. 1. 3. 오후 4:05:43.
 *
 * @author You Minsang
 ************************************************/

var util = createCommonUtil();

var moStrDate = moment().hour(00).minute(00).second(00);
var moEndDate = moment().hour(00).minute(00).second(00);

var moBeforeStrDate = moment().hour(00).minute(00).second(00);
var moBeforeEndDate = moment().hour(00).minute(00).second(00);

var moDate = {};
/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
    var vsText;
    vsText = app.getAppProperty("startTime") + "시 " + app.getAppProperty("startMinute") + "분 ~ " +
        app.getAppProperty("endTime") + "시 " + app.getAppProperty("endMinute") + "분";
    
    if (app.getAppProperty("showTotalTime")) {
        vsText += " 총소요시간 : " + app.getAppProperty("totalTime") + " 분";
    }
    return vsText;
};


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbStrTimeSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbStrTime = e.control;
    var vsStrTime = cmbStrTime.value;
    
    moDate["strTime"] = vsStrTime;
    moBeforeStrDate = moBeforeStrDate.hour(vsStrTime);
    moStrDate = moStrDate.hour(vsStrTime);
    
    checkTime();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbStrMinSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbStrMin = e.control;
    var vsStrMin = cmbStrMin.value;
    
    moDate["strMin"] = vsStrMin;
    moBeforeStrDate = moBeforeStrDate.minute(vsStrMin);
    moStrDate = moStrDate.minute(vsStrMin);
    
    checkTime();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbEndTimeSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbEndTime = e.control;
    var vsEndTime = cmbEndTime.value;
    
    moDate["endTime"] = vsEndTime;
    moBeforeEndDate = moBeforeEndDate.hour(vsEndTime);
    moEndDate = moEndDate.hour(vsEndTime);
    
    checkTime();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbEndMinSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbEndMin = e.control;
    var vsEndMin = cmbEndMin.value;
    
    moDate["endMin"] = vsEndMin;
    moBeforeEndDate = moBeforeEndDate.minute(vsEndMin);
    moEndDate = moEndDate.minute(vsEndMin);
    
    checkTime();
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbStrTimeBeforeSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /**
     * @type cpr.controls.ComboBox
     */
    var cmbStrTime = e.control;
    
    if (e.newSelection[0]) {
        moBeforeStrDate = moBeforeStrDate.hour(e.newSelection[0].value);
        
        if (!beforeCheckTime(e.control)) {
            e.preventDefault();
            if (e.oldSelection[0]) moBeforeStrDate = moBeforeStrDate.hour(e.oldSelection[0].value);
        }
    }
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbEndTimeBeforeSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbEndTime = e.control;
    
    if (e.newSelection[0]) {
        moBeforeEndDate = moBeforeEndDate.hour(e.newSelection[0].value);
        
        if (!beforeCheckTime(e.control)) {
            e.preventDefault();
            if (e.oldSelection[0]) moBeforeEndDate = moBeforeEndDate.hour(e.oldSelection[0].value);
        }
    }
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbStrMinBeforeSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbStrMin = e.control;
    
    if (e.newSelection[0]) {
        moBeforeStrDate = moBeforeStrDate.minute(e.newSelection[0].value);
        
        if (!beforeCheckTime(e.control)) {
            e.preventDefault();
            if (e.oldSelection[0]) moBeforeStrDate = moBeforeStrDate.minute(e.oldSelection[0].value);
        }
        
    }
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbEndMinBeforeSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbEndMin = e.control;
    
    if (e.newSelection[0]) {
        moBeforeEndDate = moBeforeEndDate.minute(e.newSelection[0].value);
        
        if (!beforeCheckTime(e.control)) {
            e.preventDefault();
            if (e.oldSelection[0]) moBeforeEndDate = moBeforeEndDate.minute(e.oldSelection[0].value);
        }
    }
}

function beforeCheckTime(pcCtrl) {
    
    var vdBeforeStrDate = moment(moBeforeStrDate);
    var vdBeforeEndDate = moment(moBeforeEndDate);
    
    var vsStrTime = app.lookup("cmbStrTime").value;
    var vsEndTime = app.lookup("cmbEndTime").value;
    
    var vsStrMin = app.lookup("cmbStrMin").value;
    var vsEndMin = app.lookup("cmbEndMin").value;
    
    if (pcCtrl.id == "cmbStrTime") {
        
        if (ValueUtil.isNull(vsEndTime)) return true;
        
        if (vdBeforeStrDate.format("HH") == vdBeforeEndDate.format("HH") &&
            ValueUtil.isNull(vsStrMin)) return true;
        
    } else if (pcCtrl.id == "cmbEndTime") {
        
        if (ValueUtil.isNull(vsStrTime)) return true;
        
        if (vdBeforeStrDate.format("HH") == vdBeforeEndDate.format("HH") &&
            ValueUtil.isNull(vsEndMin)) return true;
        
    } else if (pcCtrl.id == "cmbStrMin") {
        if (ValueUtil.isNull(vsStrTime) || ValueUtil.isNull(vsEndTime)) return true;
        
        if (ValueUtil.isNull(vsEndMin)) return true;
        
    } else {
        if (ValueUtil.isNull(vsStrTime) || ValueUtil.isNull(vsEndTime)) return true;
        
        if (ValueUtil.isNull(vsStrMin)) return true;
    }
    
    if (vdBeforeStrDate.format("HHmm") >= vdBeforeEndDate.format("HHmm")) {
        util.Msg.alert(app, "종료시간은 시작시간 보다 커야합니다.", null, function() {
            pcCtrl.focus();
        });
        return false;
    }
    
    return true;
}

function checkTime() {
    
    if (Object.keys(moDate).length > 3) {
        var vnTotalTime = Math.floor(moment.duration(moEndDate.diff(moStrDate)).asMinutes());
        
        util.Control.setValue(app, "optTotal", vnTotalTime);
        return vnTotalTime;
    }
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    
    //    if (e.property == "startTime") {
    //        moBeforeStrDate = moBeforeStrDate.hour(e.newValue);
    //        moStrDate = moStrDate.hour(e.newValue);
    //        moDate["strTime"] = e.newValue;
    //        
    //    } else if (e.property == "startMinute") {
    //        moBeforeStrDate = moBeforeStrDate.minute(e.newValue);
    //        moStrDate = moStrDate.minute(e.newValue);
    //        moDate["strMin"] = e.newValue;
    //        
    //    } else if (e.property == "endTime") {
    //        moBeforeEndDate = moBeforeEndDate.hour(e.newValue);
    //        moEndDate = moEndDate.hour(e.newValue);
    //        moDate["endTime"] = e.newValue;
    //        
    //    } else if (e.property == "endMinute") {
    //        moBeforeEndDate = moBeforeEndDate.minute(e.newValue);
    //        moEndDate = moEndDate.minute(e.newValue);
    //        moDate["endMin"] = e.newValue;
    //    }
    
//    if (e.newValue == "10") { // 10분일경우
//        app.lookup("dsMinute").setFilter("value.substr(1,1) != '5'");
//    } else { // 5분일경우
//        app.lookup("dsMinute").clearFilter();
//    }
    if (app.getAppProperty("intervalMinute") == '10') { // 10분일경우
        app.lookup("dsMinute").setFilter("value.substr(1,1) != '5'");
    } else { // 5분일경우
        app.lookup("dsMinute").clearFilter();
    }
    
    app.getContainer().redraw();
}

/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw( /* cpr.events.CUIEvent */ e) {
    
    var voHost = app.getHost();
    var vnStartTime = app.getAppProperty("startTime");
    var vnStartMin = app.getAppProperty("startMinute");
    var vnEndTime = app.getAppProperty("endTime");
    var vnEndMin = app.getAppProperty("endMinute");
    var intervalMinute = app.getAppProperty("intervalMinute");
    var vbHasVal = false;
    
    if (vnStartTime) {
        moBeforeStrDate = moBeforeStrDate.hour(vnStartTime);
        moStrDate = moStrDate.hour(vnStartTime);
        moDate["strTime"] = vnStartTime;
        vbHasVal = true;
    }
    
    if (vnStartMin) {
        moBeforeStrDate = moBeforeStrDate.minute(vnStartMin);
        moStrDate = moStrDate.minute(vnStartMin);
        moDate["strMin"] = vnStartMin;
        vbHasVal = true;
    }
    
    if (vnEndTime) {
        moBeforeEndDate = moBeforeEndDate.hour(vnEndTime);
        moEndDate = moEndDate.hour(vnEndTime);
        moDate["endTime"] = vnEndTime;
        vbHasVal = true;
    }
    
    if (vnEndMin) {
        moBeforeEndDate = moBeforeEndDate.minute(vnEndMin);
        moEndDate = moEndDate.minute(vnEndMin);
        moDate["endMin"] = vnEndMin;
        vbHasVal = true;
    }
    
//    if (intervalMinute) {
//        app.lookup("dsMinute").setFilter("value % '" + intervalMinute + "'== 0");
//    }
    
    checkTime();
    
    if (voHost.readOnly) {
        app.getContainer().getLayout().setColumnVisible(0, false);
        app.getContainer().getLayout().setColumnVisible(1, true);
        
        if (vbHasVal) {
            app.lookup("optViewTime").value = vnStartTime + "시 " + vnStartMin + "분 ~ " + vnEndTime + "시 " + vnEndMin + "분";
            if (app.getAppProperty("showTotalTime")) {
                app.getContainer().getLayout().setColumnVisible(2, true);
            } else {
                app.getContainer().getLayout().setColumnVisible(2, false);
            }
        } else {
            app.getContainer().getLayout().setColumnVisible(2, false)
        }
        
    } else {
        app.getContainer().getLayout().setColumnVisible(0, true);
        app.getContainer().getLayout().setColumnVisible(1, false);
        
        if (app.getAppProperty("showTotalTime")) {
            app.getContainer().getLayout().setColumnVisible(2, true);
        } else {
            app.getContainer().getLayout().setColumnVisible(2, false);
        }                
    }
    
    var vbRequired = app.getAppProperty("required");
    var voHostParent = app.getHost().getParent();
        
    if (vbRequired) {
        app.lookup("grpTime").getChildren().forEach(function(each) {
            if (each instanceof cpr.controls.ComboBox) {
                each.userAttr("required", "Y");
            }
        });
    }
}