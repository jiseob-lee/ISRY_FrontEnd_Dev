/************************************************
 * @파일명 : EmailHistoryDetail.js
 * @프로그램명 :  
 * @작성자 : Lee.Ji.Seob
 * @작성일자: 2022. 8. 23. 오후 12:57:42
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    var dmData = app.lookup("dmData");
    
    //dmData.build(voInitValue);
    dmData.setValue("SUBJECT", voInitValue["SUBJECT"]);
    dmData.setValue("USER_ID", voInitValue["USER_ID"]);
    dmData.setValue("USER_NAME", voInitValue["USER_NAME"]);
    dmData.setValue("USER_NAME_TO", voInitValue["USER_NAME_TO"]);
    dmData.setValue("MAILTO_ONLY", voInitValue["MAILTO_ONLY"]);
    dmData.setValue("MAILFROM_ONLY", voInitValue["MAILFROM_ONLY"]);
    dmData.setValue("SDATE", voInitValue["SDATE"]);
    dmData.setValue("CONTENT", voInitValue["CONTENT"]);
    dmData.setValue("SEQIDX", voInitValue["SEQIDX"]);
    
    //console.log("dmData", dmData.getDatas());
    
    util.Control.redraw(app, ["grp5"]);
    
    
    var sdate = voInitValue["SDATE"];
    var msgflag = voInitValue["MSGFLAG"];
    sdate = sdate.replace(" ", "T");
    
    var sDate = new Date(sdate);
    var cDate = new Date();
    
    if (sDate > cDate && msgflag == 0) {
        // 예약 취소 버튼 보이기
        app.lookup("btn1").visible = true;
    }
    
    //if(voInitValue){
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        //util.Control.redraw(app, paCtlId);
    //}
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
    	if (pbSuccess) {
    	    
    	    var dsAttach = app.lookup("dsAttach");
    	    var htmlStr = "";
    	    if (dsAttach.getRowCount() > 0) {
    	        
    	        for (var i=0; i < dsAttach.getRowCount(); i++) {
    	            
    	            var rowData = dsAttach.getRowData(i);
    	            var fileinfo = rowData["FILEINFO"];
    	            
    	            if (i > 0) {
    	                htmlStr += ", ";
    	            }
    	            
    	            htmlStr += "<a href=\"javascript:filedown('" + rowData["REAL_FILE_NM"] + "', '" + rowData["ATFINO"] 
    	               + "', '" + rowData["MNG_SN"] + "', '" + rowData["STRG_FILE_NM"] + "'); void(0);\">" 
    	               + rowData["FILEINFO"] + "</a> (" + bytesToSize(Number(rowData["FILE_SZ"])) + ")";
    	        }
    	    }
    		
    		var hspt2 = app.lookup("hspt2");
    		hspt2.value = htmlStr;
    	}
    });
}

function bytesToSize(bytes) {
    var sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes == 0) return '0 Byte';
    var i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
    return Math.round(bytes / Math.pow(1024, i), 2) + ' ' + sizes[i];
}

function filedown(strFileNm, strAtfino, strMngSn, strServerFileNm) {

    var locArr = location.href.split("/");
    var contextPath = "";
    if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
        contextPath = "/" + locArr[3];
    }
    
    var loc = contextPath + "/isry/itgcm/sysmgmt/file/fileDown.do" +  
            "?file=" + 
            "&filename=" + encodeURIComponent(strFileNm == null ? "" : strFileNm) +
            //"&path=" + encodeURIComponent(dmDown.getValue("strFilePath") == null ? "" : dmDown.getValue("strFilePath")) +
            "&atfino=" + encodeURIComponent(strAtfino == null ? "" : strAtfino) +
            "&mngSn=" + encodeURIComponent(strMngSn == null ? "" : strMngSn) +
            "&serverFilename=" + encodeURIComponent(strServerFileNm == null ? "" : strServerFileNm);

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
}


/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    app.close();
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
        
    cpr.core.ResourceLoader.loadScript(contextPath + "/js/filedown.js").then(function(input){});
}

/*
 * "예약 발송 취소" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    util.Msg.confirm(app, "발송 예약을 취소하시겠습니까?", null, function() {
        
        util.Submit.send(app, "subCancel", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.alert(app, "발송 예약이 취소되었습니다.", "발송 예약 취소", function() { 
                    app.getHost().returnValue = "cancel";
                    app.close();
                }, "알림");
            }
        });
    }, function() {
        return;
    }, "발송 예약 취소 확인");
    
}
