/************************************************
 * @파일명 : cmnAddrSearch.js
 * @컴포넌트기능 : 주소 검색 컴포넌트
 * @작성자 : You Minsang
 * @작성일자: 2022. 12. 19. 오후 2:54:06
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

function openJusoDig() {
    
    var detailUrl = "app/itgcms/sysmgmt/05_user/JusoModal";
    
    util.Dialog.open(app, detailUrl, "주소 검색", 675, 560, function(e) {
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnVal = dialog.returnValue;
        
        if (returnVal) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            app.setAppProperty("addrZipNo", returnValue.getValue("ZIP_NO"));
            app.setAppProperty("roadAddrValue", returnValue.getValue("ROAD_ADDR"));
            app.setAppProperty("detailAddrValue", returnValue.getValue("DETAIL_ADDR"));
            app.setAppProperty("admCode", returnValue.getValue("ADM_CODE"));
                 
    
            if (!ValueUtil.isNull(returnValue.getValue("ROAD_ADDR")) || !ValueUtil.isNull(returnValue.getValue("ROAD_ADDR"))) {
                app.getContainer().getLayout().setColumnVisible(1, true);
                
                if (!ValueUtil.isNull(app.getHost().getBindInfo("addrZipNo"))) {
                    app.lookup("sipbAddr").value = "[" + returnValue.getValue("ZIP_NO") + "] " + returnValue.getValue("ROAD_ADDR");
                } else {
                    app.lookup("sipbAddr").value = returnValue.getValue("ROAD_ADDR");
                }
                
            }
         
            var event = new cpr.events.CAppEvent("addr-change");
            event.userData = {
                zipNoValue : returnValue.getValue("ZIP_NO"),
                roadAddrValue : returnValue.getValue("ROAD_ADDR"),
                dtlAddrValue : returnValue.getValue("DETAIL_ADDR"),
                AddrRowData : returnValue
            }
            app.dispatchEvent(event);
                   
            app.getContainer().redraw();
        }
    });
}

/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw(e) {
    var group = e.control;
    
    var host = app.getHost();
    
    // fieldLabel 설정	
    var vsHostFieldLabel = host.fieldLabel;
    var vbReadOnly = host.readOnly;
    
    if (!ValueUtil.isNull(vsHostFieldLabel)) {
        app.lookup("sipbAddr").fieldLabel = vsHostFieldLabel;
    }
    
    if (vbReadOnly) {
        app.getContainer().getLayout().setColumnVisible(0, false);
        app.getContainer().getLayout().setColumnVisible(1, false);
        app.getContainer().getLayout().setColumnVisible(2, true);
        
    } else {
        app.getContainer().getLayout().setColumnVisible(0, true);
        app.getContainer().getLayout().setColumnVisible(1, true);
        app.getContainer().getLayout().setColumnVisible(2, false);
        
    }
    
    var vsAddrNo = app.getAppProperty("addrZipNo");
    var vsRoadAddr = app.getAppProperty("roadAddrValue");
    var vsDtlAddr = app.getAppProperty("detailAddrValue");
    var vsViewAddr = "";
    var vsViewSipbAddr = "";
    
    if (!ValueUtil.isNull(vsRoadAddr)) {
        
        if (!ValueUtil.isNull(vsAddrNo) && !ValueUtil.isNull(app.getHost().getBindInfo("addrZipNo"))) {
            vsViewAddr = "[" + vsAddrNo + "] ";
            vsViewSipbAddr = "[" + vsAddrNo + "] ";
        }
        
        vsViewAddr += vsRoadAddr;
        vsViewSipbAddr += vsRoadAddr;
        
        if (!ValueUtil.isNull(vsDtlAddr)) {
            vsViewAddr += " " + vsDtlAddr;
        }
        
        app.lookup("optReadAddr").value = vsViewAddr;
        app.lookup("optReadAddr").tooltip = vsViewAddr;
        
        app.lookup("sipbAddr").value = vsViewSipbAddr;
    
    }else if(ValueUtil.isNull(vsAddrNo) && ValueUtil.isNull(vsRoadAddr) && !ValueUtil.isNull(vsDtlAddr)){
        /* 2023-06-02 이관데이터(대상자 TR99990101) 주소정보가 DADDR 컬럼에만 들어가있음 (화면노출위해 추가)*/
        vsViewAddr += vsDtlAddr;
        
        app.lookup("optReadAddr").value = vsViewAddr;
        app.lookup("optReadAddr").tooltip = vsViewAddr;
    
    }else {
        app.lookup("sipbAddr").value = "";
        app.lookup("optReadAddr").value = "";
        app.lookup("ipbDtlAddr").value = "";
    }
    
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e) {
    
    if (e.property == "required") {
        var vcSipbAddr = app.lookup("sipbAddr");
        var vcDtlAddr = app.lookup("ipbDtlAddr");
        
        if (e.newValue) {
            vcSipbAddr.userAttr("required", "Y");
            vcDtlAddr.userAttr("required", "Y");
            
            if (!vcSipbAddr.style.hasClass("required")) vcSipbAddr.style.addClass("required");
            if (!vcDtlAddr.style.hasClass("required")) vcDtlAddr.style.addClass("required");
            
        } else {
            vcSipbAddr.userAttr("required", "");
            vcDtlAddr.userAttr("required", "");
            
            if (vcSipbAddr.style.hasClass("required")) vcSipbAddr.style.removeClass("required");
            if (vcDtlAddr.style.hasClass("required")) vcDtlAddr.style.removeClass("required");
        }
    }
    
    /* 변경된 속성 값 반영을 위하여 다시 그리기 요청 */
    app.getContainer().redraw();
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipbAddrClick(e) {
    var sipbAddr = e.control;
    
    //if (e.target.className.indexOf("cl-searchinput-search") != -1) return false;
    
    var event = new cpr.events.CAppEvent("before-addr-change");
    var success = app.dispatchEvent(event);
    
    if (success) openJusoDig();
    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipbAddrClear(e) {
    var sipbAddr = e.control;
    
    app.setAppProperty("addrZipNo", "");
    app.setAppProperty("roadAddrValue", "");
    app.setAppProperty("detailAddrValue", "");
    
    var event = new cpr.events.CAppEvent("addr-clear");
    app.dispatchEvent(event);
    
    /* 변경된 속성 값 반영을 위하여 다시 그리기 요청 */
    app.getContainer().redraw();
    
}