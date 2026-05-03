/************************************************
 * cmnAuthInsert.js
 * Created at 2022. 7. 26. 오후 7:41:54.
 *
 * @author rg2000
 ************************************************/

var util = createCommonUtil();

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function(){
	// TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
	return "";
};

/*
 * "파일 다운" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
	var btn1 = e.control;

    var dmParam = app.lookup("dmParam");

    dmParam.setValue("atfino", app.getAppProperty("atfino"));
    dmParam.setValue("mngSn", app.getAppProperty("mngSn"));
    dmParam.setValue("serverFilename", app.getAppProperty("serverFilename"));
    dmParam.setValue("file", app.getAppProperty("file"));
    dmParam.setValue("filename", app.getAppProperty("filename"));
    
    var locArr = location.href.split("/");
    var contextPath = "";
    if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
        contextPath = "/" + locArr[3];
    }
    
    var loc = contextPath + "/isry/itgcm/sysmgmt/file/fileDown.do" + 
        "?file=" + encodeURIComponent(dmParam.getValue("file") == null ? "" : dmParam.getValue("file")) +
        "&filename=" + encodeURIComponent(dmParam.getValue("filename") == null ? "" : dmParam.getValue("filename")) +
        //"&path=" + encodeURIComponent(dmParam.getValue("path") == null ? "" : dmParam.getValue("path"));
        "&atfino=" + encodeURIComponent(dmParam.getValue("atfino") == null ? "" : dmParam.getValue("atfino")) +
        "&mngSn=" + encodeURIComponent(dmParam.getValue("mngSn") == null ? "" : dmParam.getValue("mngSn")) +
        "&serverFilename=" + encodeURIComponent(dmParam.getValue("serverFilename") == null ? "" : dmParam.getValue("serverFilename"));
    
    //console.log("loc", loc);
    
    //loc = "http://localhost:8080/resource/cleopatra클래오파트라.js";
    //loc = "http://localhost:8080/downloadAll1.do";
    
	/*    
    //$.fileDownload(loc);
    var filename = decodeURIComponent(new URL(loc).pathname.split('/').pop());
    var link = document.createElement("a");
    link.setAttribute("href", loc);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
	*/
    
    var subDown = app.lookup("subDown");
	subDown.action = loc;
	subDown.method = "get";
	subDown.mediaType = "application/x-www-form-urlencoded;simple";
	subDown.responseType = "filedownload";
	subDown.fallbackContentType = "application/json";
	subDown.send();
	
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
	var btn1 = app.lookup("btn1");
	var buttonTitle = app.getAppProperty("buttonTitle");
	if (buttonTitle != null && buttonTitle != "") {
		btn1.value = buttonTitle;
	}
	
	//var dmParam = app.lookup("dmParam");
	//dmParam.setValue("path", app.getAppProperty("path"));
	//dmParam.setValue("file", app.getAppProperty("file"));
	//dmParam.setValue("filename", app.getAppProperty("filename"));
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){

    var locArr = location.href.split("/");
    var contextPath = "";
    if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
        contextPath = "/" + locArr[3];
    }

    var resourceLoader1 = new cpr.core.ResourceLoader();
    resourceLoader1.addScript(contextPath + "/js/egovframework/jquery-3.5.1.min.js");
    resourceLoader1.load(function() {});
}
