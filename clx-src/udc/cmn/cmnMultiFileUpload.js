/************************************************
 * cmnMultiFileUpload.js
 * Created at 2021. 12. 20. 오후 1:58:27.
 *
 * @author You Minsang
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
 * 파일관련 서버 통신
 * @param {Function} pfCallBack 파일 저장완료 후 콜백함수
 */
exports.send = function(pfCallBack) {
    
    var vcFld = app.lookup("fld");
    var vaFiles = vcFld.getFiles("file"); // 업로드된 파일
    var voDsFile = app.lookup("dsFile");
    
    doUpload(pfCallBack);
}

/**
 * 파일 업로드
 * @param {Function} pfCallBack 파일 저장완료 후 콜백함수
 */
function doUpload(pfCallBack) {
    
    var vcFld = app.lookup("fld");
    var vaFiles = vcFld.getFiles("file"); // 업로드된 파일
    
    var dsFile = app.lookup("dsFile");
    var deleteCount = dsFile.getRowStatedCount(cpr.data.tabledata.RowState.DELETED);
    
    if (vaFiles.length > 0 || deleteCount > 0) {
        var vsAttcFileNo = app.getAppProperty("atfino");
        var vsAtcmflClNm = app.getAppProperty("atcmflClNm");
        
        util.DataMap.setValue(app, "dmParam", "strAtfino", vsAttcFileNo);
        util.DataMap.setValue(app, "dmParam", "strAtcmflClNm", vsAtcmflClNm);
        
        util.Submit.addFileParameter(app, "subUpload", vaFiles);
        
        util.Submit.send(app, "subUpload", function(pbSuccess) {
            if (pbSuccess) {
                
                var vsBeforeAttcNo = util.DataMap.getValue(app, "dmParam", "strAtfino");
                var vsAttcFileNo = util.DataMap.getValue(app, "dmUpload", "strAtfino");
                
                if (vsAttcFileNo != null && vsBeforeAttcNo != vsAttcFileNo) {
                    AppUtil.setAppProperty(app, "atfino", vsAttcFileNo);
                }
                
                pfCallBack();
                
                getFiles();
            }
        });
        
    } else {
        pfCallBack();
    }
}

/**
 * 첨부파일 키값으로 파일을 가져옵니다.
 * @param {Function} pfCallBack? 파일 조회 완료 후 콜백함수
 */
function getFiles(pfCallBack) {
    
    var vcFld = app.lookup("fld");
    var vcFiles = vcFld.getFiles();
    var voDsFile = app.lookup("dsFile");
    var vsAttcFileNo = app.getAppProperty("atfino");
    var vsAtcmflClNm = app.getAppProperty("atcmflClNm");
    
    // 기존 표시된 파일 제거
    if (vcFiles.length > 0) {
        vcFiles.forEach(function(file, idx) {
            vcFld.removeFile(file, false); // remove-file 이벤트를 발생시키지 않는다.
        });
    }
    
    util.DataMap.setValue(app, "dmParam", "strAtfino", vsAttcFileNo);
    util.DataMap.setValue(app, "dmParam", "strAtcmflClNm", vsAtcmflClNm);
    
//    util.Submit.send(app, "subList", function(e) {
//        voDsFile.getRowDataRanged().forEach(function(rowData) {
//            var vsFilePath = rowData.STRG_COURS_NM + rowData.STRG_FILE_NM;
//            
//            //var findIdx = vsFilePath.indexOf("fileupload");
//            //vsFilePath = vsFilePath.substring(findIdx, vsFilePath.length).replace("fileupload", "/filepath");
//            
//            //임시(cmnSingleFileUpload와 맞춤. 추후 경로에 대한 
//            //변경사항 있을 시 변경(이지섭매니저님 도움)
//            var locArr = location.href.split("/");
//            var contextPath = "";
//                if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
//                    contextPath = "/" + locArr[3];
//                    //console.log("contextPath", contextPath);
//                }
//    
//            //var realFilePath = contextPath + vsFilePath.replace("/nas_data/", "/uploadfiles/").replace("C:/development/fileupload/", "/uploadfiles/").replace("C:\\development\\fileupload\\", "/uploadfiles/").replace(/\\/g, "/");
//            var realFilePath = util.File.makePreviewURL(app, vsFilePath.replace(/\\/g, "/"), rowData.REAL_FILE_NM);
//
//            //임시
//            
//            vcFld.addUploadedFile({
//                name: rowData.REAL_FILE_NM,
//                size: rowData.FILE_SZ,
//                type: rowData.FILE_EXTN_NM,
//                properties: {
//                    mngSn: rowData.MNG_SN,
////                    ,filePath: vsFilePath
//                    filePath: realFilePath
//                }
//            });
//        });
//        
//        // 파일 버튼 영역을 생성합니다.
//        if (app.getAppProperty("showFileBtn")) {
//            createFileBtn();
//        }
//        
//        if(typeof pfCallBack == "function"){
//            pfCallBack();
//        }
//        
//    });
    //TODO 이 위가 원본, 이 아래는 수정. dmParam에 strMngSn추가함. - 2023.03.14 이승재
    var dmDown = app.lookup("dmDown");
    util.Submit.send(app, "subList", function(e) {
        voDsFile.getRowDataRanged().forEach(function(rowData) {
            var strFilePath = rowData.STRG_COURS_NM + rowData.STRG_FILE_NM;
            var strFileNm = rowData.REAL_FILE_NM;
            var strFileSz = rowData.FILE_SZ;
            var strExtnNm = rowData.FILE_EXTN_NM;
            var strAtfino = rowData.ATFINO;
            var strMngSn = rowData.MNG_SN;
            var strServerFileNm = rowData.STRG_FILE_NM;
                
            var locArr = location.href.split("/");
            var contextPath = "";
                if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
                    contextPath = "/" + locArr[3];
                    //console.log("contextPath", contextPath);
                }
    
            //var realFilePath = contextPath + vsFilePath.replace("/nas_data/", "/uploadfiles/").replace("C:/development/fileupload/", "/uploadfiles/").replace("C:\\development\\fileupload\\", "/uploadfiles/").replace(/\\/g, "/");
//            var realFilePath = util.File.makePreviewURL(app, vsFilePath.replace(/\\/g, "/"), rowData.REAL_FILE_NM);
            var realFilePath = util.File.makePreviewURL(app, strFileNm, strAtfino, strMngSn, strServerFileNm, "");

            vcFld.addUploadedFile({
                name: strFileNm,
                size: strFileSz,
                type: strExtnNm,
                properties: {
                    mngSn: strMngSn,
                    filePath: realFilePath
                }
            });
        });
        // 파일 버튼 영역을 생성합니다.
        if (app.getAppProperty("showFileBtn")) {
            createFileBtn();
        }
        
        if(typeof pfCallBack == "function"){
            pfCallBack();
        }
        
    });
}
exports.getFiles = getFiles;

/**
 * 첨부파일 변경사항을 체크합니다.
 * @return {Boolean} 첨부파일 변경사항 여부
 */
function isFileModified() {
    
    var vbIsModified = false;
    var vnFileLength = app.lookup("fld").getFiles("file").length;
    
    if (vnFileLength > 0) {
        vbIsModified = true;
    } else if (app.lookup("dsFile").isModified()) {
        vbIsModified = true;
    }
    
    return vbIsModified;
}
exports.isFileModified = isFileModified;

/**
 * 파일 업로드 내의 추가된 전체 또는 타입의 파일들의 배열을 반환합니다.
 * @return {FileList} 파일 배열
 */
function getFileList() {
    var vcFld = app.lookup("fld");
    return vcFld.getFiles();
}
exports.getFileList = getFileList;

/**
 * 업로드된 파일의 정보 데이터 셋을 반환합니다. </br>
 * 업로드 파일의 경우 추출된 파일에서 file.getProperty("mngSn") 으로 관리 일련번호 반환받습니다.</br></br>
 * KEY {ATFINO : 파일번호, MNG_SN : 관리 일련번호, ATCMFL_CL_NM : 첨부파일분류명, REAL_FILE_NM : 실제 파일명, STRG_FILE_NM : 저장파일명</br>
 * , STRG_COURS_NM : 저장 경로명, FILE_EXTN_NM : 파일확장자명, FILE_SZ : 파일크기, FILE_STTS_SE_CD : 파일상태 구분} 
 * @return {cpr.data.RowConfigInfo[]} 파일정보 배열{[columnName: string]: string | number}[]
 */
function getAllFileDataInfo() {
    var voDsFile = app.lookup("dsFile");
    return voDsFile.getRowDataRanged();
}
exports.getAllFileDataInfo = getAllFileDataInfo;

/**
 * 모든 첨부파일 항목을 제거합니다.
 */
function removeAllFiles() {
    
    var vcFld = app.lookup("fld");
    vcFld.removeAllFiles();
}

exports.removeAllFiles = removeAllFiles;

/**
 * 조회된 파일을 대상으로 버튼 그룹으로 생성합니다.
 */
function createFileBtn() {
    var voDsFile = app.lookup("dsFile");
    var vcGrpFileBtn = app.lookup("grpFileBtn");
    
    // 초기화
    vcGrpFileBtn.removeAllChildren(true);
    
    voDsFile.getRowDataRanged().forEach(function(rowData) {
        var vcBtnFile = new cpr.controls.Button();
        vcBtnFile.userData("mngSn", rowData.MNG_SN);
        vcBtnFile.value = rowData.REAL_FILE_NM + " [" + bytesToSize(rowData.FILE_SZ) + "]";
        vcBtnFile.addEventListener("click", onFileBtnClick);
        vcBtnFile.style.css({
            "padding-left": "21px",
            "padding-right": "5px"
        });
        var vsFileTypeClass = "cl-filetype-" + rowData.FILE_EXTN_NM
        vcBtnFile.style.setClasses(["cl-fileupload-fileicon", vsFileTypeClass]);
        vcGrpFileBtn.addChild(vcBtnFile, {
            "autoSize": "width",
            "width": "100px",
            "height": "25px"
        });
    });
}

function onFileBtnClick(e) {
    /**@type cpr.controls.Button*/
    var vcFileBtn = e.control;
    var vnMngSn = vcFileBtn.userData("mngSn");
    
    doDownFile(vnMngSn);
}

function bytesToSize(bytes) {
    var sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes == 0) return '0 Byte';
    var i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
    return Math.round(bytes / Math.pow(1024, i), 2) + ' ' + sizes[i];
}

/**
 * 파일 다운로드 요청을 보냅니다
 * @param {Number} pnMngSn 첨부파일 순번
 */
function doDownFile(pnMngSn) {
    
    var voRow = app.lookup("dsFile").findFirstRow("MNG_SN == '" + pnMngSn + "'");
    
    if (!voRow) return false;
    
    var voRowData = voRow.getRowData();
    
    var vsSaveFileNm = voRowData["REAL_FILE_NM"]; //저장 파일명
    var vsFileNm = voRowData["STRG_FILE_NM"]; //파일명
    //var vsFilePath = voRowData["STRG_COURS_NM"]; //파일경로 
    var vsAtfino = voRowData["ATFINO"]; //저장 파일명
    var vsMngSn = voRowData["MNG_SN"]; //저장 파일명
    
    //util.DataMap.setValue(app, "dmDown", "strFilePath", vsFilePath + vsFileNm);
    util.DataMap.setValue(app, "dmDown", "strAtfino", vsAtfino);
    util.DataMap.setValue(app, "dmDown", "strMngSn", vsMngSn);
    util.DataMap.setValue(app, "dmDown", "strServerFileNm", vsFileNm);
    util.DataMap.setValue(app, "dmDown", "strFileNm", vsSaveFileNm);
    
    var voSumit = app.lookup("subCheckExist");
    util.Submit.send(app, "subCheckExist", function(pbSuccess) {
        if (pbSuccess) {
            if (voSumit.getMetadata("exist") == "Y") {
                
                /*
                util.Submit.send(app, "subDownLoad", function(pbSuccess) {
                    if (pbSuccess) {
                    	var dmMessage = app.lookup("dmMessage");
			        	if (dmMessage.getValue("msg") != null && dmMessage.getValue("msg") != "") {
			        		alert(dmMessage.getValue("msg"));
			        	}
                    }
                });
                */
                
                
                var locArr = location.href.split("/");
                var contextPath = "";
                if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
                    contextPath = "/" + locArr[3];
                }
                
                var dmDown = app.lookup("dmDown");
                    
			    //메뉴정보(메뉴키) 추가
			    var voMenuInfo = util.Auth.getMenuInfo(app);
			
			    var vsAppId = ""; // 앱 ID
			    var vsMenuNo = ""; // 메뉴 NO
			    var vsUpMenuId = ""; // 최상위 메뉴 NO
			    
			    if (voMenuInfo != null && voMenuInfo.size() > 0) {
			        
			        vsAppId = voMenuInfo.get("URL_ADDR"); // 앱 ID
			        vsMenuNo = voMenuInfo.get("MENU_NO"); // 메뉴 NO
			        vsUpMenuId = voMenuInfo.get("TOP_MENU_ID"); // 최상위 메뉴 NO
			        
			        //submit.setHeader("_AUTH_APP_ID", vsAppId); //sysLog 적용을 위한 hearder 앱 ID 추가  
			        //submit.addParameter("_AUTH_APP_ID", vsAppId);
			        //submit.addParameter("_AUTH_MENU_NO", vsMenuNo);
			        //submit.addParameter("_AUTH_UP_MENU_ID", vsUpMenuId);
			        console.log("voMenuInfo not empty.");
			    } else {
			    	console.log("voMenuInfo empty.");
			    }

                var loc = contextPath + "/isry/itgcm/sysmgmt/file/fileDown.do" +  
                        "?file=" + 
                        "&filename=" + encodeURIComponent(dmDown.getValue("strFileNm") == null ? "" : dmDown.getValue("strFileNm")) +
                        //"&path=" + encodeURIComponent(dmDown.getValue("strFilePath") == null ? "" : dmDown.getValue("strFilePath")) +
                        "&atfino=" + encodeURIComponent(dmDown.getValue("strAtfino") == null ? "" : dmDown.getValue("strAtfino")) +
                        "&mngSn=" + encodeURIComponent(dmDown.getValue("strMngSn") == null ? "" : dmDown.getValue("strMngSn")) +
                        "&serverFilename=" + encodeURIComponent(dmDown.getValue("strServerFileNm") == null ? "" : dmDown.getValue("strServerFileNm")) +
				        "&_AUTH_APP_ID=" + encodeURIComponent(vsAppId == null ? "" : vsAppId) +
				        "&_AUTH_MENU_NO=" + encodeURIComponent(vsMenuNo == null ? "" : vsMenuNo) +
				        "&_AUTH_UP_MENU_ID=" + encodeURIComponent(vsUpMenuId == null ? "" : vsUpMenuId);
                        
            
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
        }
    });
}

/*
 * 파일 업로드에서 download-click 이벤트 발생 시 호출.
 * 파일을 다운받는 button을 클릭 시 발생하는 이벤트. 서브미션을 통해 다운로드 버튼에 대한 구현이 필요합니다.
 */
function onFldDownloadClick( /* cpr.events.CUploadedFileEvent */ e) {
    /** 
     * @type cpr.controls.FileUpload
     */
    var fld = e.control;
    
    if (!app.getAppProperty("useDownload")) return false;
    
    //TODO 이승재 - getProperty("mngSn")에서 undefined 출력. 해당부분 주석 후 그 아래로 변경.
    var uploadedFile = e.uploadedFile; // 다운로드 받을 파일 
    var vnMngSn = uploadedFile.getProperty("mngSn");
//    var vnMngSn = uploadedFile["µSm"]["properties"]["filePath"].split("mngSn=")[1].split("&")[0];
    doDownFile(vnMngSn);
}

/*
 * 파일 업로드에서 removebutton-click 이벤트 발생 시 호출.
 * 파일을 삭제하는 버튼을 클릭 시 발생하는 이벤트.
 */
function onFldRemovebuttonClick(e) {
    var fld = e.control;
    
    var selFiles = fld.getSelection();
    
    var dsFile = app.lookup("dsFile");
    
    for (var i = 0; i < selFiles.length; i++) {
        
        /** @type Object */
        var file1 = selFiles[i];
        
        for (var j = 0; j < dsFile.getRowCount(); j++) {
            if (file1["name"] == dsFile.getValue(j, "REAL_FILE_NM")) {
                dsFile.deleteRow(j);
                break;
            }
        }
        
    };
    
}

/*
 * 파일 업로드에서 add-file 이벤트 발생 시 호출.
 * 파일 추가 후 발생하는 이벤트입니다.
 */
function onFldAddFile(e) {
    var fld = e.control;
    
    var event = new cpr.events.CFileUploadEvent("add-file", e);
    app.dispatchEvent(event);
}

/*
 * 파일 업로드에서 add-before-file 이벤트 발생 시 호출.
 * 파일을 추가 하기전에 발생하는 이벤트입니다. event.preventDefault()를 하면 파일을 추가하지 않습니다.
 */
function onFldAddBeforeFile(e) {
    var fld = e.control;
    var vaNewFile = e.files;
    
    if (vaNewFile.length == 0) return false;
    
    vaNewFile.forEach(function(each) {
        var vsFileNm = each.name;
        util.File.checkFileExt(app, vsFileNm);
    });
    
    var event = new cpr.events.CFileUploadEvent("add-before-file", e);
    app.dispatchEvent(event);
}

/*
 * 파일 업로드에서 remove-before-file 이벤트 발생 시 호출.
 * 파일을 삭제 하기 전에 발생하는 이벤트 입니다. event.preventDefault()를 하면 파일을 삭제하지 않습니다.
 */
function onFldRemoveBeforeFile(e) {
    var fld = e.control;
    
    var event = new cpr.events.CFileUploadEvent("remove-before-file", e);
    app.dispatchEvent(event);
}

/*
 * 파일 업로드에서 remove-file 이벤트 발생 시 호출.
 * 파일을 삭제 후 발생하는 이벤트입니다.
 */
function onFldRemoveFile(e) {
    var fld = e.control;
    
    var event = new cpr.events.CFileUploadEvent("remove-file", e);
    app.dispatchEvent(event);
}

/*
 * 파일 업로드에서 selection-change 이벤트 발생 시 호출.
 * 선택이 변경된 후 발생하는 이벤트.
 */
function onFldSelectionChange(e) {
    var fld = e.control;
    
    var event = new cpr.events.CSelectionEvent("selection-change", e);
    app.dispatchEvent(event);
}

/*
 * 파일 업로드에서 before-selection-change 이벤트 발생 시 호출.
 * 선택이 변경되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change를 발생합니다.
 */
function onFldBeforeSelectionChange(e) {
    var fld = e.control;
    
    var event = new cpr.events.CSelectionEvent("before-selection-change", e);
    app.dispatchEvent(event);
}

/*
 * 파일 업로드에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onFldItemClick(e) {
    var fld = e.control;
    var file = e.item;
    
    // 체크박스 선택시 예외   
    if (e.target.className.indexOf("cl-fileupload-checkbox") != -1) return false;
    
    //console.log("file.type 1", file.type);
    
    if (file.type == "pdf") {
        var vnMngSn = file.getProperty("mngSn");
        
        var voRow = app.lookup("dsFile").findFirstRow("MNG_SN == '" + vnMngSn + "'");
        
        if (!voRow) return false;
        var voRowData = voRow.getRowData();
        
        //**@type String*/
        //var vsFilePath = voRowData["STRG_COURS_NM"]; //파일경로 
        var vsFileNm = voRowData["STRG_FILE_NM"]; //파일명
        var vsAtfino = voRowData["ATFINO"];
        var vsMngSn = voRowData["MNG_SN"];
        var vsServerFileNm = voRowData["STRG_FILE_NM"];
        
        // 톰캣 서버에서 설정한 path 경로에 따라 변경되야함
        
        //var findIdx = vsFilePath.indexOf("fileupload");
        //vsFilePath = vsFilePath.substring(findIdx, vsFilePath.length).replace("fileupload", "/filepath");
 
        //vsFilePath = vsFilePath.replace("/nas_data/", "/uploadfiles/").
                        //replace("C:/development/fileupload/", "/uploadfiles/").
                        //replace("C:\\development\\fileupload\\", "/uploadfiles/").
                        //replace(/\\/g, "/");
        
        //vsFilePath = vsFilePath.replace(/\\/g, "/");
        
        //var locArr = location.href.split("/");
        //var contextPath = "";
        //if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
            //contextPath = "/" + locArr[3];
        //}
        
        //var strFilePath = vsFilePath + vsFileNm;
        
        //var strFilePath = util.File.makePreviewURL(app, strFilePath.replace(/\\/g, "/"), voRowData["REAL_FILE_NM"], "pdfPreview");
        var strFilePath = util.File.makePreviewURL(app, voRowData["REAL_FILE_NM"], vsAtfino, vsMngSn, vsServerFileNm, "pdfPreview");
        
        //console.log("strFilePath", strFilePath);
        
        var udcPdfViewer = new udc.cmn.cmnPdfViewer("udcPdfViewer");
        udcPdfViewer.setAppProperty("fileUrl", strFilePath);
        
        app.getRootAppInstance().floatControl(udcPdfViewer, {
            top: "0px",
            bottom: "0px",
            left: "0px",
            right: "0px"
        });
    
    } else if (file.type == "png" || file.type == "jpg" || file.type == "jpeg" || file.type == "gif") {
        
        var vnMngSn = file.getProperty("mngSn");
        //console.log("vnMngSn", vnMngSn);
        //var dsFile = app.lookup("dsFile")
        //var rowDatas = dsFile.getRowDataRanged();
        //console.log("rowDatas", rowDatas);
        
        var voRow = app.lookup("dsFile").findFirstRow("MNG_SN == '" + vnMngSn + "'");
        
        if (!voRow) return false;
        var voRowData = voRow.getRowData();
        
        //**@type String*/
        //var vsFilePath = voRowData["STRG_COURS_NM"]; //파일경로 
        var vsFileNm = voRowData["STRG_FILE_NM"]; //파일명
        var vsAtfino = voRowData["ATFINO"];
        var vsMngSn = voRowData["MNG_SN"];
        var vsServerFileNm = voRowData["STRG_FILE_NM"];
        
        //vsFilePath = vsFilePath.replace("/nas_data/", "/uploadfiles/").
                        //replace("C:/development/fileupload/", "/uploadfiles/").
                        //replace("C:\\development\\fileupload\\", "/uploadfiles/").
                        //replace(/\\/g, "/");
        
        //vsFilePath = vsFilePath.replace(/\\/g, "/");
        
        //var locArr = location.href.split("/");
        //var contextPath = "";
        //if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
            //contextPath = "/" + locArr[3];
        //}
        
        //var strFilePath = vsFilePath + vsFileNm;
        
        //var strFilePath = util.File.makePreviewURL(app, strFilePath.replace(/\\/g, "/"), voRowData["REAL_FILE_NM"], "");
        var strFilePath = util.File.makePreviewURL(app, voRowData["REAL_FILE_NM"], vsAtfino, vsMngSn, vsServerFileNm, "imagePreview");
         
        console.log("strFilePath", strFilePath);
        
        var vaImageCtrl = [];
        
        var vcChildImg = new cpr.controls.Image("image1");
        vcChildImg.src = strFilePath;
        vcChildImg.style.css("cursor", "pointer");
        vaImageCtrl.push(vcChildImg);
        
        /* 이미지 뷰어 상세 UDC 생성  */
        var udcImageViewer = new udc.cmn.cmnImageViewerDetail("udcImageViewer");
        udcImageViewer.setAppProperty("imagesArr", vaImageCtrl);
        udcImageViewer.setAppProperty("clickImageId", vcChildImg.id);
        
        app.getRootAppInstance().floatControl(udcImageViewer, {
            top: "0px",
            bottom: "0px",
            left: "0px",
            right: "0px"
        });
        
    }
    
    var event = new cpr.events.CItemEvent("item-click", e);
    app.dispatchEvent(event);
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e) {
    
    if (e.property == "showFileBtn") {
        var vcCont = app.getContainer();
        
        if (e.newValue) {
            vcCont.getLayout().setRowVisible(0, false);
            vcCont.getLayout().setRowVisible(1, true);
        } else {
            vcCont.getLayout().setRowVisible(0, true);
            vcCont.getLayout().setRowVisible(1, false);
        }
    }
}

/*
 * 파일 업로드에서 sendbutton-click 이벤트 발생 시 호출.
 * 파일을 전송하는 button을 클릭 시 발생하는 이벤트. 서브미션을 통해 전송 버튼에 대한 구현이 필요합니다.
 */
function onFldSendbuttonClick(e){
    var fld = e.control;
    //alert("전체 다운");
    if (!app.getAppProperty("useDownload")) return false;
    
    if(fld.getFiles().length < 1){
        util.Msg.alert(app, "다운로드 가능한 파일이 없습니다.")
        return;
    }
    var vsAttcFileNo = app.getAppProperty("atfino");
    var dmDownAll = app.lookup("dmDownAll");
    dmDownAll.setValue("strAttcFileNo", vsAttcFileNo);
   
    util.Submit.send(app, "subDownloadAll", function(pbSuccess){
    	if(pbSuccess){
    		
    	}
    });
}

/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw(e){
    var group = e.control;
    
    var host = app.getHost();
    var vbReadOnly = host.readOnly;
    var vcFileUload = app.lookup("fld");
    var vsUseBtn = app.getAppProperty("useButtonSet");
    
    // 읽기 전용
    if(vbReadOnly){
        vcFileUload.buttons = ["send"];
        vcFileUload.emptyMessage = "";
    } else {
        if(vsUseBtn == "all"){
            vcFileUload.buttons = ["send", "add", "remove"];
        } else if(vsUseBtn == "add"){
            vcFileUload.buttons = ["send", "add"];
        } else if(vsUseBtn == "remove"){
            vcFileUload.buttons = ["send", "remove"];
        } else {
            vcFileUload.buttons = ["send"];
        }
        
        vcFileUload.emptyMessage = "더블 클릭 또는 파일 드래그 앤 드랍";
    }

}
