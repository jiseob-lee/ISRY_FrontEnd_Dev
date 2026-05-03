/************************************************
 * cmnTelNo.js
 * Created at 2022. 12. 22. 오전 9:47:03.
 *
 * @author You Minsang
 ************************************************/

var util = createCommonUtil();

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
    
    var vsTelNoVal = app.getAppProperty("value");
    var vsViewTelNo = "";
    
    if (!ValueUtil.isNull(vsTelNoVal)) {
        vsViewTelNo = util.Validator.phoneFormatter(vsTelNoVal, 1)
    }
    
    return vsViewTelNo;
};

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpbViewTelNoKeyup(e) {
    var ipbViewTelNo = e.control;
    
    //if (ipbViewTelNo.displayText.length < 8) return;
    
    var vsFormatVal = util.Validator.phoneFormatter(ipbViewTelNo.displayText, 1);
    ipbViewTelNo.putValue(vsFormatVal);
    
    var vsNewVal = ipbViewTelNo.value;
    app.setAppProperty("value", vsNewVal.split('-').join(''));
}

/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpbViewTelNoBlur(e) {
    var ipbViewTelNo = e.control;
    
    if (!ValueUtil.isNull(ipbViewTelNo.value)) {
        var vsNewVal = ipbViewTelNo.value;
        app.setAppProperty("value", vsNewVal.split('-').join(''));
        
        if (app.getAppProperty("isValidationChk")) {
            if (!util.Validator.isAllTelNo(ipbViewTelNo.value)) {
                //util.Msg.alert(app, "WRN-M016", ipbViewTelNo.fieldLabel, null, null, ipbViewTelNo);
                util.Msg.alert(app, "WRN-M016", ipbViewTelNo.fieldLabel);
            }
        }
        
    } else {
        app.setAppProperty("value", "");
    }
    
}

/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw(e) {
    var group = e.control;
    
    var host = app.getHost();
    var vcIpbTelNo = app.lookup("ipbTelNo");
    
    if (!ValueUtil.isNull(host.fieldLabel)) {
        vcIpbTelNo.fieldLabel = host.fieldLabel;
    }
    
    var vbRequired = app.getAppProperty("required");
    
    if (vbRequired) {
        vcIpbTelNo.userAttr("required", "Y");
        
    } else {
        vcIpbTelNo.userAttr("required", "");
    }
    
    var vsTelNoVal = app.getAppProperty("value");
    
    if (!ValueUtil.isNull(vsTelNoVal)) {
        var vsSplitVal = vsTelNoVal.split('-').join('');
        app.lookup("ipbViewTelNo").value = util.Validator.phoneFormatter(vsSplitVal, 1);
    } else {
        app.lookup("ipbViewTelNo").value = "";
    }
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e) {
    
    if (e.property == "value") {
        app.getContainer().redraw();
    }
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpbViewTelNoKeydown(e){
    var ipbViewTelNo = e.control;
    
    //if (!ValueUtil.isNull(ipbViewTelNo.value)) {
        var vsNewVal = ipbViewTelNo.value;
        app.setAppProperty("value", vsNewVal.split('-').join(''));
        
        //if (app.getAppProperty("isValidationChk")) {
            //if (!util.Validator.isAllTelNo(ipbViewTelNo.value)) {
                //util.Msg.alert(app, "WRN-M016", ipbViewTelNo.fieldLabel, null, null, ipbViewTelNo);
            //}
        //}
        
    //} else {
        //app.setAppProperty("value", "");
    //}
}

/*
 * 인풋 박스에서 change 이벤트 발생 시 호출.
 * 값이 변경 되었을때 발생하는 DOM 이벤트.
 */
function onIpbViewTelNoChange(e){
    var ipbViewTelNo = e.control;
    
    if (!ValueUtil.isNull(ipbViewTelNo.value)) {
        
        if (app.getAppProperty("isValidationChk")) {
            if (!util.Validator.isAllTelNo(ipbViewTelNo.value)) {
                //util.Msg.alert(app, "WRN-M016", ipbViewTelNo.fieldLabel, null, null, ipbViewTelNo);
                util.Msg.alert(app, "WRN-M016", ipbViewTelNo.fieldLabel);
            }
        }
    }
}
