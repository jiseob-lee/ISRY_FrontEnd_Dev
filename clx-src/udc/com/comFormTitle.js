/************************************************
 * comFormTitle.js
 * Created at 2022. 1. 12. 오후 4:05:43.
 *
 * @author You Minsang
 ************************************************/

var mbCollapsed = false;
var maResizeCtrlsConstraint = [];

//공통 유틸(Util) 클래스
var util = createCommonUtil();

function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var vcCtrl = app.getAppProperty("ctrl");
    var vbUseResize = app.getAppProperty("useResize");
    var vcBtnCollapse = app.lookup("btnCollapse");
    
    if (vcCtrl) {
        app.lookup("optTilte").value = vcCtrl.fieldLabel;
    } else {
        if (app.lookup("optTilte").value == "") {
            app.lookup("optTilte").value = "제목없음";
        }
    }
    
    if (vbUseResize) {
        vcBtnCollapse.visible = true;
    }
}

/*
 * 버튼(btnCollapse)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCollapseClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnCollapse = e.control;
    
    var hostApp = app.getHostAppInstance();
    var vcParentCtrl = app.getHost().getParent();
    var vsResizeCtrlId = app.getAppProperty("resizeCtrlId");
    var vaResizeCtrl = [];
    
    // 부모 그룹이 버티컬 레이아웃일 경우 동작 
    if (!vcParentCtrl.getLayout() instanceof cpr.controls.layouts.VerticalLayout) return;
    
    if (ValueUtil.isNull(vsResizeCtrlId)) {
        vcParentCtrl.getChildren().forEach(function(ctrl) {
            if (ctrl.type == "udc.com.comFormTitle") return;
            vaResizeCtrl.push(ctrl);
        });
        
    } else {
        var vaResizeCtrlId = vsResizeCtrlId.split(",");
        vaResizeCtrlId.forEach(function(ctrlId) {
            var vcCtrl = hostApp.lookup(ctrlId);
            vaResizeCtrl.push(vcCtrl);
        });
    }
    
    var btnCollapse = e.control;
    
    if (mbCollapsed) {
        btnCollapse.style.removeClass("btn-collapse-search-box");
        btnCollapse.style.addClass("btn-expand-search-box");
        // 펼침
        vaResizeCtrl.forEach(function(ctrl) {
            ctrl.visible = true;
        });
        mbCollapsed = false;
    } else {
        btnCollapse.style.removeClass("btn-expand-search-box");
        btnCollapse.style.addClass("btn-collapse-search-box");
        
        // 접음
        vaResizeCtrl.forEach(function(ctrl) {
            ctrl.visible = false;
        });
        mbCollapsed = true;
    }
    
}

/*
 * 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    
    app.dispatchEvent(new cpr.events.CUIEvent("addBtn-Click"));
}