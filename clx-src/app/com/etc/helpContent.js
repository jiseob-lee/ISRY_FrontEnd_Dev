/************************************************
 * @파일명 : helpContent.js
 * @프로그램명 :  
 * @작성자 : Hong.Jun.woo
 * @작성일자: 2023. 1. 31. 오전 9:57:34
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


function bytesToSize(bytes) {
    var sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes == 0) return '0 Byte';
    var i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
    return Math.round(bytes / Math.pow(1024, i), 2) + ' ' + sizes[i];
}

//파일 다운로드 요청을 보낸다.
function doDownFile(psFileNm, psAtfino, psMngSn, psServerFileNm) {
    
    var locArr = location.href.split("/");
    var contextPath = "";
    if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
        contextPath = "/" + locArr[3];
    }
    
    var loc = contextPath + "/isry/itgcm/sysmgmt/file/fileDownWeb.do" +
        "?file=" +
        "&filename=" + encodeURIComponent(psFileNm == null ? "" : psFileNm) +
        //"&path=" + encodeURIComponent(psSaveFileNm == null ? "" : psSaveFileNm);
        "&atfino=" + encodeURIComponent(psAtfino == null ? "" : psAtfino) +
        "&mngSn=" + encodeURIComponent(psMngSn == null ? "" : psMngSn) +
        "&serverFilename=" + encodeURIComponent(psServerFileNm == null ? "" : psServerFileNm);
    
    console.log("헬프 URL", loc);
    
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
        .done(function(data, message, xhr) {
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
          
        });
    
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e) {
    
    document.title = "도움말";
    
    var menuInfo = cpr.core.Platform.INSTANCE.getParameter("MENU_NM");
    var fileNo = cpr.core.Platform.INSTANCE.getParameter("ATFINO");
    
    app.lookup("comFormTitle").title = menuInfo + " 도움말";
    
    util.DataMap.setValue(app, "dmParam", "strAtfino", fileNo);
    
    //console.log("fileNo", fileNo);
    
    var voDsFile = app.lookup("dsFile");
    
    //조회 서브미션 호출
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            var count = voDsFile.getRowCount();
            
            if (count == 0) {
                return false;
            }
            
            var voRow = voDsFile.getRow(count - 1);
            
            //console.log("STRG_COURS_NM", voRow.getValue("STRG_COURS_NM"));
            
            if (!voRow) return false;
          
            var fileType = voRow.getValue("FILE_EXTN_NM");
            
            if (fileType.toUpperCase() == "PDF") {
                var embPage = app.lookup("embPageHelp");
                
                //**@type String*/
                //var vsFilePath = voRow.getValue("STRG_COURS_NM"); //파일경로 
                var vsFileNm = voRow.getValue("STRG_FILE_NM"); //파일명
                var vsAtfino = voRow.getValue("ATFINO");
                var vsMngSn = voRow.getValue("MNG_SN");
                var vsServerFileNm = voRow.getValue("STRG_FILE_NM");
                
                //var strFilePath = vsFilePath + vsFileNm;
            
                //strFilePath = util.File.makePreviewURL(app, strFilePath.replace(/\\/g, "/"), voRow.getValue("REAL_FILE_NM"), "pdfPreview");
                var strFilePath = util.File.makePreviewURLWeb2(app, voRow.getValue("STRG_COURS_NM"), vsServerFileNm);
                
                var postMethod = embPage.getPostMethod(strFilePath);
                postMethod.submit();
                
            } else if (fileType.toUpperCase() == "AVI" || fileType.toUpperCase() == "MP4" || fileType.toUpperCase() == "MP3") {
                app.getContainer().getLayout().setRowVisible(1, false);
                app.getContainer().getLayout().setRowVisible(2, true);
                
                var vsFileNm = voRow.getValue("STRG_FILE_NM"); //파일명
                var vsAtfino = voRow.getValue("ATFINO");
                var vsMngSn = voRow.getValue("MNG_SN");
                var vsServerFileNm = voRow.getValue("STRG_FILE_NM");
                
                //var strFilePath = util.File.makePreviewURLWeb(app, voRow.getValue("REAL_FILE_NM"), vsAtfino, vsMngSn, vsServerFileNm, "movie");
                var strFilePath = util.File.makePreviewURLWeb2(app, voRow.getValue("STRG_COURS_NM"), vsServerFileNm);
                
                //app.lookup("vidHelp").src = "동영상파일 path";
                app.lookup("vidHelp").src = strFilePath;
            }
        }
    });
    
}

/*
 * "도움말 다운로드" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    var voDsFile = app.lookup("dsFile");
    //var strFilePath = voDsFile.getValue(0, "STRG_COURS_NM") + voDsFile.getValue(0, "STRG_FILE_NM");
    var strFileNm = "";
    var strFileSz = "";
    var strAtfino = "";
    var strMngSn = "";
    var strServerFileNm = "";
    
    if (voDsFile != null && voDsFile.getRowCount() > 0) {
        strFileNm = voDsFile.getValue(voDsFile.getRowCount() - 1, "REAL_FILE_NM");
        strFileSz = voDsFile.getValue(voDsFile.getRowCount() - 1, "FILE_SZ");
        strAtfino = voDsFile.getValue(voDsFile.getRowCount() - 1, "ATFINO");
        strMngSn = voDsFile.getValue(voDsFile.getRowCount() - 1, "MNG_SN");
        strServerFileNm = voDsFile.getValue(voDsFile.getRowCount() - 1, "STRG_FILE_NM");
    }
    
    //util.DataMap.setValue(app, "dmDown", "strFilePath", strFilePath);
    util.DataMap.setValue(app, "dmDown", "strFileNm", strFileNm);
    util.DataMap.setValue(app, "dmDown", "strFileSz", bytesToSize(strFileSz));
    util.DataMap.setValue(app, "dmDown", "strAtfino", strAtfino);
    util.DataMap.setValue(app, "dmDown", "strMngSn", strMngSn);
    util.DataMap.setValue(app, "dmDown", "strServerFileNm", strServerFileNm);
    
    var voSumit = app.lookup("subCheckExist");
    util.Submit.send(app, "subCheckExist", function(pbSuccess) {
        if (pbSuccess) {
            if (voSumit.getMetadata("exist") == "Y") {
                doDownFile(strFileNm, strAtfino, strMngSn, strServerFileNm);
            }
        }
    });
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    self.close();
}
