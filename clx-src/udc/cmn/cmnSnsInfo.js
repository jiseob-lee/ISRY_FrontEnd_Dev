/************************************************
 * cmnSnsInfo.js
 * Created at 2022. 12. 23. 오전 9:47:03.
 *
 * @author You Minsang
 ************************************************/

var util = createCommonUtil();

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
    
    return;
};

exports.focusSnsId = function() {
    app.lookup("ipbSnsId").focus();
};
/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw(e) {
    var group = e.control;
    
    var host = app.getHost();
    var vcIpbSnsId = app.lookup("ipbSnsId");
    var vcCmbSnsSeCd = app.lookup("cmbSnsSeCd");
    
    if (app.lookup("dsSnsSeCd").getRowCount() < 1) return;
    
    var vsSnsSeCd = app.getAppProperty("snsSeCd");
    var vsSnsId = app.getAppProperty("snsId");
    var vsViewText = "";
    
    if (!ValueUtil.isNull(vsSnsSeCd)) {
        var item = app.lookup("cmbSnsSeCd").getItemByValue(vsSnsSeCd);
        vsViewText = item.label + " / ";
    }
    
    if (!ValueUtil.isNull(vsSnsId)) {
        vsViewText += vsSnsId;
    }
    
    app.lookup("optViewSns").value = vsViewText;
    
    if (host.readOnly) {
        app.getContainer().getLayout().setColumnVisible(0, false);
        app.getContainer().getLayout().setColumnVisible(1, true);
    } else {
        
        if (ValueUtil.isNull(vsSnsSeCd)) {
            app.lookup("cmbSnsSeCd").selectItem(0);
            app.lookup("ipbSnsId").enabled = false;
        } else {            
            app.lookup("ipbSnsId").enabled = true;
        }
        
        app.getContainer().getLayout().setColumnVisible(0, true);
        app.getContainer().getLayout().setColumnVisible(1, false);
    }
    
    if (!ValueUtil.isNull(host.fieldLabel)) {
        vcIpbSnsId.fieldLabel = host.fieldLabel;
    }
    
    var vbRequired = app.getAppProperty("required");
    
    if (vbRequired) {
        vcIpbSnsId.userAttr("required", "Y");
        vcCmbSnsSeCd.userAttr("required", "Y");
        
        app.lookup("cmbSnsSeCd").getItem(0).label = "선택";
        
    } else {
        vcIpbSnsId.userAttr("required", "");
        vcCmbSnsSeCd.userAttr("required", "");
        
        app.lookup("cmbSnsSeCd").getItem(0).label = "미선택";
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
    
    util.Submit.send(app, "subOnload", function(success) {
        
        if (success) {
            app.getContainer().redraw();
        }
    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSnsSeCdSelectionChange(e) {
    var cmbSnsSeCd = e.control;
    
    if (!ValueUtil.isNull(cmbSnsSeCd.value)) {
        app.lookup("ipbSnsId").enabled = true;
        app.lookup("ipbSnsId").focus();
        
    } else {
        app.lookup("ipbSnsId").enabled = false;
        app.lookup("ipbSnsId").value = "";
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpbSnsIdKeyup(e){
    var ipbSnsId = e.control;
         
    if (e.keyCode == 229) {
        util.Msg.alert(app, "WRN-M018", null, null, null, ipbSnsId);
    }
}
