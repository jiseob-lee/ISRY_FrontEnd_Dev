/************************************************
 * comReport.js
 * Created at 2022. 1. 10. 오전 10:06:04.
 *
 * @author You Minsang
 ************************************************/

/**
 * 동적으로 생성하는 DIV 의 id 넘버링
 */
var mnIndex = 0;

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function(){
	// TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
	return "";
};


/**
 * Clip Report를 생성합니다.
 */
exports.setReportParam = function(){
            
	setReport({
		filePath : app.getAppProperty("filePath"),
		param : app.getAppProperty("data"),
		options : {
			defaultRatio : app.getAppProperty("defaultRatio"),
			customSaveButton : app.getAppProperty("customSaveButton"),
			useAccessibility : app.getAppProperty("useAccessibility"),
			headerButtonSize : app.getAppProperty("headerButtonSize"),
			setSaveButtonVisible : app.getAppProperty("setSaveButtonVisible"),
			setPrintButtonVisible : app.getAppProperty("setPrintButtonVisible"),
			setRatioComboVisible : app.getAppProperty("setRatioComboVisible"),
			setRatioComboNameVisible : app.getAppProperty("setRatioComboNameVisible"),
			setInfoButtonVisible : app.getAppProperty("setInfoButtonVisible"),
			setCloseButtonVisible : app.getAppProperty("setCloseButtonVisible"),
			setPageBoxVisible : app.getAppProperty("setPageBoxVisible"),
		}
	});	
}

/**
 * 레포트를연동합니다.
 * @param {
 *      filePath : String <!-- 레포트 파일 경로 -->,
 *      param : cpr.data.DataMap <!-- 파라미터로 전달할 데이터맵 객체 -->,
 *      options? : JSON <!-- viewer 옵션 설정 -->
 * } poParam
 */
function setReport(poParam){
    
    if(poParam==null) {
        alert("데이터 파라미터는 필수값입니다.");
        return false;
    }
      
    if(poParam.filePath == null) {
        alert("레포트 파일 경로를 찾을 수 없습니다.");
        return false;
    }
    
    /* 생성된 DIV 에 레포트 연동 */
    cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function(){
        
        /** @type cpr.controls.EmbeddedPage */  
        var vcEmpReport = app.lookup("empReport");
                      
        //var postMethod = vcEmpReport.getPostMethod("../ClipReport5/test.jsp");   
        var postMethod = vcEmpReport.getPostMethod("../ClipReport5/report.jsp");    
        postMethod.addParameter("filePath", poParam.filePath);
        
        if(poParam.param){
            /**@type cpr.data.DataMap*/
            var voDmParam = poParam.param;
            var voParamData = voDmParam.getDatas();
            
            postMethod.addParameter("params", JSON.stringify(voParamData));         
        }    
            
        postMethod.submit();        
        postMethod.dispose();        
        
    });
}

/**
 * clip report 연동
 * @param {cpr.core.AppInstance} app
 * @param {String} psReportId
 * @param {any} poParam
 */
function _clip (poParam) {
           
   
}   

/**
 * clip report option 설정
 * @param {any} report
 * @param {any} option
 */   
function _setClipOption (report, option) {
    
    /*
     * TODO 레포트 옵션을 추가적으로 작성하기 위해서 다음 내용을 확인하십시오.
     * 1. udc/scr/report/ClipReport 의 앱속성에 추가해야할 속성을 작성합니다.
     * 2. setReport 의 option 에 추가한 앱속성을 작성합니다.
     * 3. _setClipOption 에 레포트 옵션을 설정합니다. 설정값은 option["앱속성명"] 으로 호출합니다.
     */
    
    // 1. 화면 비율 
    if(option["defaultRatio"] != null) {
        report.setDefaultRatio(option["defaultRatio"]);
    }
    
    // 2. 커스텀 저장 버튼 사용 여부 (hwp, xls, pdf, doc 순)
    if(option["customSaveButton"] != null){
        var vaUseCustomBtn = option["customSaveButton"].replace(/ /gi, "").split(",");
        var vbUseBtn0 = vaUseCustomBtn[0] == "true" ? true: false;
        var vbUseBtn1 = vaUseCustomBtn[1] == "true" ? true: false;
        var vbUseBtn2 = vaUseCustomBtn[2] == "true" ? true: false;
        var vbUseBtn3 = vaUseCustomBtn[3] == "true" ? true: false;
        report.setCustomSaveButton(vbUseBtn0, vbUseBtn1, vbUseBtn2, vbUseBtn3); 
    }
    
    // 3. 웹 접근성 준수 여부 (설정 시 HTML4로 구성)
    if(option["useAccessibility"] != null) {
        report.setAccessibility(option["useAccessibility"]);
    }
    
    // 4. 헤더버튼 사이즈
    if(option["headerButtonSize"] != null) {
        var vsButtonSize = parseInt(option["headerButtonSize"]) + "px";
        report.setHeaderButtonSize(vsButtonSize);
    }
    
    // 5. 저장버튼 visible 여부
    if(option["setSaveButtonVisible"] != null) {
        var vbVisible = option["setSaveButtonVisible"] ? "visible" : "hidden";
        report.setStyle("save_button", "visibility : " + vbVisible);
    }
    
    // 6. 프린트버튼 visible 여부
    if(option["setPrintButtonVisible"] != null) {
        var vbVisible = option["setPrintButtonVisible"] ? "visible" : "hidden";
        report.setStyle("print_button", "visibility : " + vbVisible);
    }
    
    // 7. 화면비율 콤보박스 visible 여부
    if(option["setRatioComboVisible"] != null) {
        var vbVisible = option["setRatioComboVisible"] ? "visible" : "hidden";
        report.setStyle("zoomIn", "visibility : " + vbVisible);
    }
    
    // 8. info버튼 visible 여부
    if(option["setInfoButtonVisible"] != null) {
        var vbVisible = option["setInfoButtonVisible"] ? "visible" : "hidden";
        report.setStyle("info_box", "visibility : " + vbVisible);
    }
    
    // 9. 닫기버튼 visible 여부
    if(option["setCloseButtonVisible"] != null) {
        var vbVisible = option["setCloseButtonVisible"] ? "visible" : "hidden";
        report.setStyle("close_button", "visibility : " + vbVisible);
    }
    
    // 10. 페이징박스 visible 여부
    if(option["setPageBoxVisible"] != null) {
        var vbVisible = option["setPageBoxVisible"] ? "visible" : "hidden";
        report.setStyle("firstPage_button", "visibility : " + vbVisible);
        report.setStyle("prev_button", "visibility : " + vbVisible);
        report.setStyle("next_button", "visibility : " + vbVisible);
        report.setStyle("lastPage_button", "visibility : " + vbVisible);
        report.setStyle("count_box", "visibility : " + vbVisible);
    }
    
    // 11. 화면비율 콤보 아이템 visible 여부
    if(option["setRatioComboNameVisible"] != null) {
        var vaRatioItemVisible = option["setRatioComboNameVisible"].replace(/ /gi, "").split(",");
        if(vaRatioItemVisible.length != 2) {
            alert("형식이 잘못되었습니다.\n예시 : 70%,false")
        } else {
            var vbVisible = vaRatioItemVisible[1] =="true" ? true: false;           
            report.setRatioComboNameVisible(vaRatioItemVisible[0], vbVisible);
        }
    }
}