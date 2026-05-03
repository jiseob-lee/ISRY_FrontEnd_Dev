/************************************************
 * cmnTimeCombo.js
 * Created at 2022. 1. 3. 오후 4:05:43.
 *
 * @author You Minsang
 ************************************************/

var util = createCommonUtil();

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
    var vsText;
    vsText = app.getAppProperty("startTime").substr(0, 2) + " : " + app.getAppProperty("startTime").substr(2, 2) +
        " ~ " + app.getAppProperty("endTime").substr(0, 2) + " : " + app.getAppProperty("endTime").substr(2, 2);
    
    return vsText;
};

/*
 * 데이트 인풋에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onDtiStartTimeBlur( /* cpr.events.CFocusEvent */ e) {
    /**
     * @type cpr.controls.DateInput
     */
    var dtiStartTime = e.control;
    
    if (app.lookup("dtiEndTime").focused) {
        return false;
    }
    
    checkTime(dtiStartTime);
    
}

/*
 * 데이트 인풋에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onDtiEndTimeBlur( /* cpr.events.CFocusEvent */ e) {
    /** 
     * @type cpr.controls.DateInput
     */
    var dtiEndTime = e.control;
    
    if (app.lookup("dtiStartTime").focused) {
        return false;
    }
    
    checkTime(dtiEndTime);
}

/**
 * 시간 유효성 체크
 * @param {cpr.controls} pcCtrl 데이트 인풋 컨트롤
 */
function checkTime(pcCtrl) {
    
    var vsStartTime = app.lookup("dtiStartTime").value;
    var vsEndTime = app.lookup("dtiEndTime").value;
    
    var vnStartTime = Number(vsStartTime);
    var vnEndTime = Number(vsEndTime);
    
    if (vnStartTime == 0 || vnEndTime == 0) return;
    
    if (vnStartTime >= vnEndTime) {
        util.Msg.alert(app, "종료시간은 시작시간 보다 커야합니다.", null, function() {
            pcCtrl.focus();
        });
    }
}

/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw(e) {
    var group = e.control;
    var host = app.getHost();
    
    var vsText = "";
    var vsStartTime = app.getAppProperty("startTime");
    var vsEndTime = app.getAppProperty("endTime");
    
    if(!ValueUtil.isNull(vsStartTime)){
        vsText = app.getAppProperty("startTime").substr(0, 2) + " : " + app.getAppProperty("startTime").substr(2, 2) + " ~ ";
    }
    
    if(!ValueUtil.isNull(vsEndTime)){
        if(!ValueUtil.isNull(vsText)){
            vsText += app.getAppProperty("endTime").substr(0, 2) + " : " + app.getAppProperty("endTime").substr(2, 2);
        } else {
            vsText = "~ " + app.getAppProperty("endTime").substr(0, 2) + " : " + app.getAppProperty("endTime").substr(2, 2);
        }
    }
       
    app.lookup("optViewTime").value = vsText;
    
    if (host.readOnly) {
        app.getContainer().getLayout().setColumnVisible(0, false);
        app.getContainer().getLayout().setColumnVisible(1, true);
    } else {
        app.getContainer().getLayout().setColumnVisible(0, true);
        app.getContainer().getLayout().setColumnVisible(1, false);
    }
    
    var vbRequired = app.getAppProperty("required");
    
    if (vbRequired) {
        app.lookup("dtiStartTime").userAttr("required", "Y");
        app.lookup("dtiEndTime").userAttr("required", "Y");
    }
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e) {
    
    app.getContainer().redraw();
}