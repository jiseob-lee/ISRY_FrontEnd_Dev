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

    dmParam.setValue("file", app.getAppProperty("file"));
    dmParam.setValue("filename", app.getAppProperty("filename"));
    
    //var locArr = location.href.split("/");
    //var contextPath = "";
    //if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
        //contextPath = "/" + locArr[3];
    //}
    
    //var loc = contextPath + "/isry/itgcm/sysmgmt/file/fileDownHttp.do" + 
        //"?file=" + encodeURIComponent(dmParam.getValue("file") == null ? "" : dmParam.getValue("file")) +
        //"&filename=" + encodeURIComponent(dmParam.getValue("filename") == null ? "" : dmParam.getValue("filename"));
    
    //console.log("loc", loc);
    
    //var subDown = app.lookup("subDown");
    
    //subDown.setRequestActionUrl(loc);
    
	//util.Submit.send(app, "subDown", function(pbSuccess) {
		//if (pbSuccess) {
			//var dmMessage = app.lookup("dmMessage");
			//if (dmMessage.getValue("msg") != null && dmMessage.getValue("msg") != "") {
				//alert(dmMessage.getValue("msg"));
			//}
		//}
	//});
	
	var loc = dmParam.getValue("file")
	var tail = loc.substring(loc.indexOf("kr") + 2);
	
    switch (window.location.hostname) {
    case "localhost" :
        //loc = "http://localhost:8880/ISRY_BackEnd" + tail;
        break;
        
    case "127.0.0.1" :
       loc = "http://127.0.0.1:8880/ISRY_BackEnd" + tail;
       break;
    
    case "www.isry.go.kr" :
        loc = "http://www.isry.go.kr" + tail;
        break;
        
    case "10.33.2.59" :
        loc = "http://10.33.2.59" + tail;
        break;
       
    case "pre.youthsafety.go.kr" :
        loc = "https://pre.youthsafety.go.kr" + tail;
        break;
       
    case "gov.youthsafety.go.kr" :
        loc = "https://gov.youthsafety.go.kr" + tail;
        break;
        
    default :
        break;
    }
    
    $.ajax({
        url: loc,
        data: {},
        method: "GET",
        //dataType: "json",
        cache: false,
        xhrFields: {
            responseType: "blob"
        }
    })
    .done(function (data, message, xhr) { 
        //hideAjaxImage(); 
        if (xhr.readyState == 4 && xhr.status == 200) {
            // 성공했을때만 파일 다운로드 처리하고
            //var disposition = xhr.getResponseHeader('Content-Disposition'); 
            var filename = dmParam.getValue("filename"); 
            //if (disposition && disposition.indexOf('attachment') !== -1) { 
                //var filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/; 
                //var matches = filenameRegex.exec(disposition); 
                //if (matches != null && matches[1]) filename = matches[1].replace(/['"]/g, ''); 
            //}
            var blob = new Blob([data]); 
            var link = document.createElement('a'); 
            link.href = window.URL.createObjectURL(blob); 
            link.download = decodeURIComponent(filename); 
            link.click(); 
        } else {
            //실패했을때는 alert 메시지 출력
            alert("다운로드에 실패하였습니다."); 
        }
    })
    .fail(function(xhr, status, errorThrown) {
        alert("다운로드에 실패하였습니다.");
        //console.log("xhr", xhr);
        //console.log("errorThrown", errorThrown);
        //console.log("status", status);
    });
    
	/*
	var options = { 
        url: loc 
        //, beforeSubmit  : loadingAjaxImage 
        , contentType: "application/x-www-form-urlencoded;charset=UTF-8" 
        , xhr: function () { 
                var xhr = new XMLHttpRequest(); 
                xhr.onreadystatechange = function () { 
                    //response 데이터를 바이너리로 처리한다. 세팅하지 않으면 default가 text 
                    xhr.responseType = "blob"; 
                }; 
                return xhr; 
            } 
        , type: "GET" 
        , success: function (data, message, xhr) { 
            //hideAjaxImage(); 
            if (xhr.readyState == 4 && xhr.status == 200) {
                // 성공했을때만 파일 다운로드 처리하고
                var disposition = xhr.getResponseHeader('Content-Disposition'); 
                var filename; 
                if (disposition && disposition.indexOf('attachment') !== -1) { 
                    var filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/; 
                    var matches = filenameRegex.exec(disposition); 
                    if (matches != null && matches[1]) filename = matches[1].replace(/['"]/g, ''); 
                } 
                var blob = new Blob([data]); 
                var link = document.createElement('a'); 
                link.href = window.URL.createObjectURL(blob); 
                link.download = filename; 
                link.click(); 
            }else{   
                //실패했을때는 alert 메시지 출력
                alert("다운로드에 실패하였습니다."); 
            } 
        } 
    }; 
    $.ajaxSubmit( options );
    */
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
