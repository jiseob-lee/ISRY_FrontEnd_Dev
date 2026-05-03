/************************************************
 * @파일명 : udcCmnEmail.js
 * @컴포넌트기능 : 이메일 컴포넌트
 * @작성자 : You Minsang
 * @작성일자: 2022. 11. 02. 오후 1:10:16
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

var util = createCommonUtil();

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
    return "";
};

/**
 * UDC의 AppInstance를 반환합니다.
 */
exports.getUDCApp = function() {
    return app;
};

function setFocus() {
    app.lookup("ipbEmadrId").focus();
}
exports.setFocus = setFocus;

/**
 * 이메일 주소를 반환 합니다.
 */
function getEmadr() {
    var vsEmadr = app.lookup("ipbEmadrId").value;
    
    if ((ValueUtil.isNull(app.lookup("cmbEmadrDmn").value) || app.lookup("cmbEmadrDmn").value == "0") && !ValueUtil.isNull(app.lookup("ipbEmadrDmn").value)) {
        vsEmadr += "@" + app.lookup("ipbEmadrDmn").value;
        
    } else if (!ValueUtil.isNull(app.lookup("cmbEmadrDmn").value) && app.lookup("cmbEmadrDmn").value != "0") {
        vsEmadr += "@" + app.lookup("cmbEmadrDmn").text;
    }
    
    app.setAppProperty("value", vsEmadr, false);
    
    return vsEmadr;
}
exports.getEmadr = getEmadr;

/**
 * 이메일 주소를 셋팅합니다.
 */
function setEmadr(psValue) {
    var vsValue = "";
    var vsEmadrId = "";
    var vsEmadrDmn = "";
    var voCombo;
    
    var voDsEmailDom = app.lookup("dsEmailDomains");
    
    // 최초 도메인이 로드되지않았을경우 로드이벤트에서 처리
    if (voDsEmailDom.getRowCount() < 1) return;
    
    if (!ValueUtil.isNull(psValue)) {
        vsValue = psValue;
    } else {
        app.lookup("ipbEmadrId").value = "";
        app.lookup("ipbEmadrDmn").value = "";
        app.lookup("cmbEmadrDmn").selectItem(0);
        
        return;
    }
    
    //값을 셋팅 한다.
    app.setAppProperty("value", vsValue.trim(), false);
    
    if (vsValue.indexOf("@") > -1) {
        vsEmadrId = vsValue.substring(0, vsValue.indexOf("@"));
        vsEmadrDmn = vsValue.substring(vsValue.indexOf("@") + 1, vsValue.length);
    } else {
        vsEmadrId = vsValue;
        vsEmadrDmn = "";
    }
    
    app.lookup("ipbEmadrId").value = vsEmadrId;
    
    var chkDomain = false;
    
    var item = app.lookup("cmbEmadrDmn").getItems();
    for (var i = 0; i < item.length; i++) {
        if (item[i].label == vsEmadrDmn)
            chkDomain = true;
    }
    
    if (chkDomain) {
        app.lookup("cmbEmadrDmn").selectItemByLabel(vsEmadrDmn);
        
    } else if (!ValueUtil.isNull(vsValue)) {
        app.lookup("ipbEmadrDmn").value = vsEmadrDmn;
        app.lookup("cmbEmadrDmn").selectItemByValue("0");
    }
}
exports.setEmadr = setEmadr;

/*
 * Body에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw( /* cpr.events.CUIEvent */ e) {
    
    var host = app.getHost();
    var vcIpbEmadrId = app.lookup("ipbEmadrId");
    var vcIpbEmadrDmn = app.lookup("ipbEmadrDmn");
    var vcCmbEmadrDmn = app.lookup("cmbEmadrDmn");
    
    var vsFieldLable = host.fieldLabel;
    
    if (!ValueUtil.isNull(vsFieldLable)) {
        vcIpbEmadrId.fieldLabel = vsFieldLable;
        vcIpbEmadrDmn.fieldLabel = vsFieldLable;
        vcCmbEmadrDmn.fieldLabel = vsFieldLable;
    }
    
    // 직접입력 도메인 값을 초기화
    vcIpbEmadrDmn.value = "";
    
    var vbRequired = app.getAppProperty("required");
    
    if (vbRequired) {
        
        vcIpbEmadrId.userAttr("required", "Y");
        
        if (vcCmbEmadrDmn.value == "0") { // 직접입력인 경우
            vcIpbEmadrDmn.userAttr("required", "Y");
            vcCmbEmadrDmn.userAttr("required", "");
        } else {
            vcIpbEmadrDmn.userAttr("required", "");
            vcCmbEmadrDmn.userAttr("required", "Y");
        }
        
        if (!vcIpbEmadrId.style.hasClass("required")) {
            vcIpbEmadrId.style.addClass("required");
        }
        
    } else {
        vcIpbEmadrId.userAttr("required", "");
        vcIpbEmadrDmn.userAttr("required", "");
        vcCmbEmadrDmn.userAttr("required", "");
        
        if (vcIpbEmadrId.style.hasClass("required")) {
            vcIpbEmadrId.style.removeClass("required");
        }
    }
    
    var vsEmailAddr = app.getAppProperty("value");
    
    var vbReadOnly = host.readOnly;
    
    if (vbReadOnly) {
        app.getContainer().getLayout().setColumnVisible(0, false);
        app.getContainer().getLayout().setColumnVisible(1, true);
        app.lookup("optEmailView").value = vsEmailAddr;
        app.lookup("optEmailView").tooltip = vsEmailAddr;
    } else {
        app.getContainer().getLayout().setColumnVisible(0, true);
        app.getContainer().getLayout().setColumnVisible(1, false);
        setEmadr(vsEmailAddr);
    }
}

/*
 * Body에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    
    if (e.property == "value") {
        
        var voValueChangeEv = new cpr.events.CValueChangeEvent("value-change", {
            oldValue: e.oldValue,
            newValue: e.newValue
        });
        
        app.dispatchEvent(voValueChangeEv);
        
        app.getContainer().redraw();
        
    } else if(e.property == "dsDomain"){
        var voDsDomain = e.newValue;        
        voDsDomain.copyToDataSet(app.lookup("dsEmailDomains"));
        
        setEmadr(app.getAppProperty("value"));
    }
    
}

/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onBlur( /* cpr.events.CFocusEvent */ e) {
    var ctrl = e.control;
    
    getEmadr();
    
    //if (!ValueUtil.isNull(app.lookup("ipbEmadrId").value) && !ValueUtil.isNull(ctrl.value) && ctrl == app.lookup("ipbEmadrDmn")) {
        //var vsEmail = app.getAppProperty("value");
        
        //if (!util.Validator.emailCheck(vsEmail)) {
            //util.Msg.alert(app, "WRN-M016", "이메일", null, null, ctrl);
        //}
    //}
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmdEmadrDmnSelectionChange2(e) {
    var cmdEmadrDmn = e.control;
    
    /**
     * @type cpr.controls.ComboBox
     */
    var cmdEmadrDmn = e.control;
    var vcContainer = app.getContainer();
    var vcIpbEmailDmn = app.lookup("ipbEmadrDmn");
    var vcIpbEmadrId = app.lookup("ipbEmadrId");
    var vcCmbEmadrDmn = app.lookup("cmbEmadrDmn");
    var vcGrpCont = app.lookup("grpCont");
    
    if (vcCmbEmadrDmn.value == "0") {
        vcGrpCont.getLayout().setColumnVisible(2, true);
        //vcIpbEmailDmn.focus();
    } else {
        vcGrpCont.getLayout().setColumnVisible(2, false);
    }
    
    // 필수값 처리시 직접입력, 선택입력 required 처리
    var vbRequired = app.getAppProperty("required");
    if (vbRequired) {
        
        if (vcCmbEmadrDmn.value == "0") { // 직접입력인 경우
            vcIpbEmailDmn.userAttr("required", "Y");
            vcCmbEmadrDmn.userAttr("required", "");
        } else {
            vcIpbEmailDmn.userAttr("required", "");
            vcCmbEmadrDmn.userAttr("required", "Y");
        }
    }
    
    getEmadr();
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
    
    if (app.getAppProperty("isPopUp")) {
        app.lookup("grpCont").getLayout().setColumns(["1fr", "16px", "1fr", "1fr"]);
    }
    
    if (app.getAppProperty("useCmnDomain")) {
        util.Submit.send(app, "subOnload", function(success) {
            
            if (success) {
                setEmadr(app.getAppProperty("value"));
            }
        });        
    }     
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpbEmadrIdKeyup2(e) {
    var ipbEmadrId = e.control;
    
    if (e.keyCode == 229) {
        util.Msg.alert(app, "WRN-M017", null, null, null, ipbEmadrId);
    }
}