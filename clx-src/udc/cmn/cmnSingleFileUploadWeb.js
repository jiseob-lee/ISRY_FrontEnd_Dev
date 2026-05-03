/************************************************
 * cmnSingleFileUpload.js
 * Created at 2022. 5. 14. 오후 6:38:37.
 *
 * @author rg2000
 ************************************************/

var util = createCommonUtil();
var mbIsFileChange = false;

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    
    //    console.log("getText...");
    //    var vcFld = app.lookup("fld");
    //    var vcFiles = vcFld.file;
    //    var voDsFile = app.lookup("dsFile");
    //    var vsAttcFileNo = app.getAppProperty("atfino");
    //    var vsAtcmflClNm = app.getAppProperty("atcmflClNm");
    //    console.log("vsAttcFileNo", vsAttcFileNo);
    //    console.log("vsAtcmflClNm", vsAtcmflClNm);
    //    // 기존 표시된 파일 제거
    //    if (vcFiles != null) {
    //        vcFld.value = null; // remove-file 이벤트를 발생시키지 않는다.
    //    }
    //    
    //    util.DataMap.setValue(app, "dmParam", "strAtfino", vsAttcFileNo);
    //    util.DataMap.setValue(app, "dmParam", "strAtcmflClNm", vsAtcmflClNm);
    //    
    //    util.Submit.send(app, "subList", function(pbSuccess) {
    //        if (pbSuccess) {
    //            
    //            var strFileNm = "";
    //            
    //            var dmDown = app.lookup("dmDown");
    //            if (dmDown != null) {
    //                dmDown.clear();
    //            }
    //            
    //            /** @type cpr.data.DataSet */
    //            var dsFile = app.lookup("dsFile");
    //            
    //            if (dsFile != null && dsFile.getRowCount() > 0) {
    //                var strFilePath = dsFile.getValue(0, "STRG_COURS_NM") + dsFile.getValue(0, "STRG_FILE_NM");
    //                strFileNm = dsFile.getValue(0, "REAL_FILE_NM");
    //                var strFileSz = dsFile.getValue(0, "FILE_SZ");
    //                var strExtnNm = dsFile.getValue(0, "FILE_EXTN_NM");
    //                console.log("strFileNm", strFileNm);
    //                var realFilePath;
    //                var findIdx = strFilePath.indexOf("fileupload");
    //                realFilePath = strFilePath.substring(findIdx, strFilePath.length).replace("fileupload", "/filepath");
    //                
    //                var file = new cpr.controls.UploadedFile({
    //                        name: strFileNm,
    //                        size: strFileSz,
    //                        type: strExtnNm,
    //                        properties: {
    //                            filePath: realFilePath
    //                        }});                                     
    //                vcFld.files = [file]; 
    //                
    //                dmDown.setValue("strFilePath", strFilePath);
    //                dmDown.setValue("strFileNm", strFileNm);
    //                dmDown.setValue("strFileSz", bytesToSize(strFileSz));
    //                
    //                // pdf 미리보기 표시여부
    //                var strFileExtnNm = dsFile.getValue(0, "FILE_EXTN_NM");
    //                //if (strFileExtnNm.toLowerCase() == "pdf" || strFileExtnNm.toLowerCase() == "jpg" || strFileExtnNm.toLowerCase() == "jpeg" || strFileExtnNm.toLowerCase() == "png" || strFileExtnNm.toLowerCase() == "gif") {
    //                    //app.lookup("grpFileView").getLayout().setColumnVisible(1, true);
    //                //} else {
    //                    app.lookup("grpFileView").getLayout().setColumnVisible(1, false);
    //                //}
    //            }
    //            
    //            //vcFld.value = strFileNm;
    //            //app.getContainer().redraw();
    //            
    //            //if (typeof pfCallBack == "function") {
    //                //pfCallBack();
    //            //}
    //            console.log("....");
    //            return "123";
    //        }
    //    });
    //return "222";
    return app.getAppProperty("fileName");
};

/**
 * 파일관련 서버 통신
 * @param {Function} pfCallBack 파일 저장완료 후 콜백함수
 */
exports.send = function(pfCallBack) {
    
    var vcFld = app.lookup("fld");
    var vaFiles = vcFld.file; // 업로드된 파일
    var voDsFile = app.lookup("dsFile");
    
    doUpload(pfCallBack);
}

/**
 * 파일 업로드
 * @param {Function} pfCallBack 파일 저장완료 후 콜백함수
 */
function doUpload(pfCallBack) {
    
    /** @type cpr.controls.FileInput */
    var vcFld = app.lookup("fld");
    
    var vaFiles = vcFld.file; // 업로드된 파일
    var voDsFile = app.lookup("dsFile");
    
    if (vaFiles != null) {
        
        var vsAttcFileNo = app.getAppProperty("atfino");
        var vsAtcmflClNm = app.getAppProperty("atcmflClNm");
        
        util.DataMap.setValue(app, "dmParam", "strAtfino", vsAttcFileNo);
        util.DataMap.setValue(app, "dmParam", "strAtcmflClNm", vsAtcmflClNm);
        util.DataMap.setValue(app, "dmParam", "strMngSn", "1");
        
        util.Submit.send(app, "subList", function(pbSuccess) {
            
            if (pbSuccess) {
                
                if (vaFiles.constructor.name == "File") {
                    
                    if (voDsFile != null) {
                        for (var i = 0; i < voDsFile.getRowCount(); i++) {
                            voDsFile.deleteRow(i);
                        }
                    }
                    
                    util.Submit.send(app, "subDelete", function(pbSuccess) {
                        if (pbSuccess) {
                            
                            util.Submit.addFileParameter(app, "subUpload", vaFiles);
                            
                            if(app.getHostAppInstance().id.includes('OffcsSgnngManageWeb')){
                                app.lookup("subUpload").action = '/isry/itgcm/sysmgmt/file/offcsSgnngUpload.do';
                            }
                            
                            util.Submit.send(app, "subUpload", function(pbSuccess) {
                                if (pbSuccess) {
                                    
                                    var vsBeforeAttcNo = util.DataMap.getValue(app, "dmParam", "strAtfino");
                                    var vsAttcFileNo = util.DataMap.getValue(app, "dmUpload", "strAtfino");
                                    if (vsBeforeAttcNo != vsAttcFileNo) {
                                        AppUtil.setAppProperty(app, "atfino", vsAttcFileNo);
                                    }
                                    
                                    vcFld.clear();
                                    
                                    pfCallBack();
                                    
                                    getFiles();
                                }
                            });
                        }
                    });
                    
                } else {
                    pfCallBack();
                }
            }
        });
        
    } else {
        
        // 파일 삭제
        if (voDsFile.getRowCount() > 0) {
                        
            util.Submit.send(app, "subDelete", function(pbSuccess) {
                if (pbSuccess) {
                    pfCallBack();
                }
            });
        } else {
            pfCallBack();
        }       
    }    
}

/**
 * 첨부파일 키값으로 파일을 가져옵니다.
 * @param {Function} pfCallBack? 파일 조회 완료 후 콜백함수
 */
function getFiles(pfCallBack) {
    
    var vcFld = app.lookup("fld");
    var vcFiles = vcFld.file;
    var voDsFile = app.lookup("dsFile");
    var vsAttcFileNo = app.getAppProperty("atfino");
    var vsAtcmflClNm = app.getAppProperty("atcmflClNm");
    
    // 기존 표시된 파일 제거
    if (vcFiles != null) {
        vcFld.value = null; // remove-file 이벤트를 발생시키지 않는다.
    }
    
    util.DataMap.setValue(app, "dmParam", "strAtfino", vsAttcFileNo);
    util.DataMap.setValue(app, "dmParam", "strAtcmflClNm", vsAtcmflClNm);
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
                    
            var dmDown = app.lookup("dmDown");
            if (dmDown != null) {
                dmDown.clear();
            }
            
            /** @type cpr.data.DataSet */
            var dsFile = app.lookup("dsFile");
            
            if (dsFile != null && dsFile.getRowCount() > 0) {
                var strFilePath = dsFile.getValue(0, "STRG_COURS_NM") + dsFile.getValue(0, "STRG_FILE_NM");
                var strFileNm = dsFile.getValue(0, "REAL_FILE_NM");
                var strFileSz = dsFile.getValue(0, "FILE_SZ");
                var strExtnNm = dsFile.getValue(0, "FILE_EXTN_NM");
                var strAtfino = dsFile.getValue(0, "ATFINO");
                var strMngSn = dsFile.getValue(0, "MNG_SN");
                var strServerFileNm = dsFile.getValue(0, "STRG_FILE_NM");
                
                var locArr = location.href.split("/");
               
                var contextPath = "";
                if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
                    contextPath = "/" + locArr[3];
                   
                }
                
                //var realFilePath = contextPath + strFilePath.replace("/nas_data/", "/uploadfiles/").replace("C:/development/fileupload/", "/uploadfiles/").replace("C:\\development\\fileupload\\", "/uploadfiles/").replace(/\\/g, "/");
                //var realFilePath = util.File.makePreviewURL(app, strFilePath.replace(/\\/g, "/"), strFileNm);
//                var realFilePath = util.File.makePreviewURL(app, strFileNm, strAtfino, strMngSn, strServerFileNm, "");
                var realFilePath = "/upfile/" + dsFile.getValue(0, "STRG_COURS_NM").split("\\").join("/") + strServerFileNm;
                
                var profile = util.Auth.getUserInfo(app, "PROFILE"); // 서버 PROFILE
            
                var domain = "";
                
                switch (profile) {
                    case "local": // 로컬호스트
                        domain = "http://localhost:8880/ISRY_BackEnd";
                        break;
                    case "dev2": // 개발서버 : 톰캣, JBoss
                        if (location.href.indexOf("/ISRY_BackEnd") > -1) {
                            domain = "http://10.33.2.59:8880";
                        } else {
                            domain = "http://10.33.2.59";
                        }
                        break;
                    case "real1": // 행정망 운영
                        domain = "https://gov.youthsafety.go.kr";
                        break;
                    case "real2": // 인터넷망 운영 
                        domain = "https://gov.youthsafety.go.kr";
                        break;
                    case "pre": // 인터넷망 스테이징 운영 
                        domain = "https://pre.youthsafety.go.kr";
                        break;
                    default:
                        break;
                }
                
                realFilePath = domain + realFilePath;
                
                var file = new cpr.controls.UploadedFile({
                    name: strFileNm,
                    size: strFileSz,
                    type: strExtnNm,
                    properties: {
                        filePath: realFilePath
                    }
                });
                vcFld.files = [file];
                
                //dmDown.setValue("strFilePath", strFilePath);
                dmDown.setValue("strFileNm", strFileNm);
                dmDown.setValue("strFileSz", bytesToSize(strFileSz));
                dmDown.setValue("strAtfino", strAtfino);
                dmDown.setValue("strMngSn", strMngSn);
                dmDown.setValue("strServerFileNm", strServerFileNm);
                
                // pdf 미리보기 표시여부
                var strFileExtnNm = dsFile.getValue(0, "FILE_EXTN_NM");
                if (strFileExtnNm.toLowerCase() == "pdf" || strFileExtnNm.toLowerCase() == "jpg" || strFileExtnNm.toLowerCase() == "jpeg" || strFileExtnNm.toLowerCase() == "png" || strFileExtnNm.toLowerCase() == "gif") {
                    app.lookup("grpFileView").getLayout().setColumnVisible(1, true);
                } else {
                    app.lookup("grpFileView").getLayout().setColumnVisible(1, false);
                }
            }
            
            vcFld.value = strFileNm;
            mbIsFileChange = false;
            app.getContainer().redraw();
            
            if (typeof pfCallBack == "function") {
                pfCallBack();
            }
        }
    });
}
exports.getFiles = getFiles;

/**
 * 파일 업로드 내의 추가된 전체 파일들의 배열을 반환합니다.
 * @return {FileList} 파일
 */
function getFileList() {
    var vcFld = app.lookup("fld");
    return vcFld.files;
}
exports.getFileList = getFileList;

/**
 * 첨부파일 변경사항을 체크합니다.
 * @return {Boolean} 첨부파일 변경사항 여부
 */
function isFileModified() {
    
    var vbIsModified = false;
    
    if (mbIsFileChange) {
        vbIsModified = true;
    } else if (app.lookup("dsFile").isModified()) {
        vbIsModified = true;
    }
    
    return vbIsModified;
}
exports.isFileModified = isFileModified;

function bytesToSize(bytes) {
    var sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes == 0) return '0 Byte';
    var i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
    return Math.round(bytes / Math.pow(1024, i), 2) + ' ' + sizes[i];
}

//파일 다운로드 요청을 보낸다.
function doDownFile(psFileNm, psAtfino, psMngSn, psServerFileNm) {
    //공통코드 서브미션 호출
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
    
    var loc = contextPath + "/isry/itgcm/sysmgmt/file/fileDownWeb.do" +
        "?file=" +
        "&filename=" + encodeURIComponent(psFileNm == null ? "" : psFileNm) +
        //"&path=" + encodeURIComponent(psSaveFileNm == null ? "" : psSaveFileNm);
        "&atfino=" + encodeURIComponent(psAtfino == null ? "" : psAtfino) +
        "&mngSn=" + encodeURIComponent(psMngSn == null ? "" : psMngSn) +
        "&serverFilename=" + encodeURIComponent(psServerFileNm == null ? "" : psServerFileNm);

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

exports.doDownFile = doDownFile;

function getStrFilePath() {
    var dmDown = app.lookup("dmDown");
    return dmDown.getValue("strFilePath");
}
exports.getStrFilePath = getStrFilePath;

function getStrFileNm() {
    var dmDown = app.lookup("dmDown");
    return dmDown.getValue("strFileNm");
}
exports.getStrFileNm = getStrFileNm;

function getAtfino() {
    var dmDown = app.lookup("dmDown");
    return dmDown.getValue("strAtfino");
}
exports.getAtfino = getAtfino;

function getMngSn() {
    var dmDown = app.lookup("dmDown");
    return dmDown.getValue("strMngSn");
}
exports.getMngSn = getMngSn;

function getServerFileNm() {
    var dmDown = app.lookup("dmDown");
    return dmDown.getValue("strServerFileNm");
}
exports.getServerFileNm = getServerFileNm;

/**
 * 업로드된 파일의 정보 데이터 셋을 반환합니다. </br>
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
 * 첨부파일 항목을 제거합니다.
 */
function removeAllFiles() {
    
    var vcFld = app.lookup("fld");
    vcFld.clear();
    
    var dmDown = app.lookup("dmDown");
    if (dmDown != null) {
        dmDown.clear();
    }
    
    app.lookup("grpFileView").getLayout().setColumnVisible(1, false);
}
exports.removeAllFiles = removeAllFiles;

/*
 * 아웃풋(optFileView)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptFileViewClick(e) {
    var optFileView = e.control;
    
    if (!app.getAppProperty("useDownload")) return false;
    
    /** @type cpr.data.DataSet */
    var dsFile = app.lookup("dsFile");
    
    if (dsFile.getRowCount() == 0) {
        return false;
    }
    
    //var strFilePath = dsFile.getValue(0, "STRG_COURS_NM") + dsFile.getValue(0, "STRG_FILE_NM");
    var strFileNm = dsFile.getValue(0, "REAL_FILE_NM");
    var strFileSz = dsFile.getValue(0, "FILE_SZ");
    var strAtfino = dsFile.getValue(0, "ATFINO");
    var strMngSn = dsFile.getValue(0, "MNG_SN");
    var strServerFileNm = dsFile.getValue(0, "STRG_FILE_NM");
    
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

function checkAcceptFile(psFileNm){
    
    //개발자가 허용한 파일 확장자 체크
    var psAcceptFile =  app.getAppProperty("acceptFile");    
    if(ValueUtil.isNull(psAcceptFile)) return true;
    
    psAcceptFile = psAcceptFile.toUpperCase();
    var vbCheck = false;
    
    var arrStr = ValueUtil.split(psFileNm, ".");
    var extStr = arrStr[arrStr.length - 1].toUpperCase();
    
    if(psAcceptFile.indexOf(extStr) != -1){
         vbCheck = true;
    }    
    
    if (!vbCheck) {
        util.Msg.alert(app, "ERR-M007", extStr);
                
        return false;
    }
    
    return true;   
}

/*
 * "파일선택" 버튼(btnFileSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileSelectClick(e) {
    var btnFileSelect = e.control;
    
    app.lookup("fld").openFileChooser();
}

/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw(e) {
    var group = e.control;
    
    var host = app.getHost();
    var voContLot = app.getContainer().getLayout();
    // readOnly 동작시 view 설정
    if (host.readOnly) {
        voContLot.setColumnVisible(0, false);
        voContLot.setColumnVisible(1, true);
    } else {
        voContLot.setColumnVisible(0, true);
        voContLot.setColumnVisible(1, false);
    }
    var vbUseDownload = app.getAppProperty("useDownload");
    var vcOptFile = app.lookup("optFileView");
    
    if (vbUseDownload) {
        if (vcOptFile.style.getClasses().length == 0) {
            vcOptFile.style.addClass("underline");
        }
        vcOptFile.style.css({
            "cursor": "pointer",
            "font-weight": "bold"
        });
    } else {
        if (vcOptFile.style.getClasses().length > 0) {
            vcOptFile.style.removeClass("underline");
        }
        vcOptFile.style.css({
            "cursor": "",
            "font-weight": "normal"
        });
    }
}

/*
 * 파일 인풋에서 before-value-change 이벤트 발생 시 호출.
 * FileInput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 change를 발생합니다.
 */
function onFldBeforeValueChange(e) {
    var fld = e.control;
    var vsNewFileNm = e.newValue;
    
    if (!ValueUtil.isNull(vsNewFileNm)) {
        if (!util.File.checkFileExt(app, vsNewFileNm) || !checkAcceptFile(vsNewFileNm)) e.preventDefault();
        
        var event = new cpr.events.CValueChangeEvent("before-file-change", e);
        var success = app.dispatchEvent(event);
        
        if (!success) e.preventDefault();
    }
}

/*
 * 파일 인풋에서 value-change 이벤트 발생 시 호출.
 * FileInput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onFldValueChange(e) {
    var fld = e.control;
    
    mbIsFileChange = true;
    
    var event = new cpr.events.CValueChangeEvent("file-change", e);
    app.dispatchEvent(event);
}

/*
 * 파일 인풋에서 clear 이벤트 발생 시 호출.
 * FileInput의 클리어버튼을 클릭하여 값이 Clear될때 발생하는 이벤트
 */
function onFldClear(e) {
    var fld = e.control;
    
    mbIsFileChange = true;
    
    var voDsFile = app.lookup("dsFile");
    var vnRowCnt = voDsFile.getRowCount();
    if (voDsFile.getRowCount() > 0) {
        for (var i = 0; i < vnRowCnt; i++) {
            voDsFile.deleteRow(i);
        }
    }
    
    var event = new cpr.events.CUIEvent("file-clear", e);
    app.dispatchEvent(event);
}

/*
 * "미리보기" 버튼(btnFileView)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileViewClick(e) {
    var btnFileView = e.control;
    var voDsFile = app.lookup("dsFile");
    var strFileExtnNm = voDsFile.getValue(0, "FILE_EXTN_NM");
    
    var locArr = location.href.split("/");
   
    var contextPath = "";
    if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
        contextPath = "/" + locArr[3];      
    }
        
    if (strFileExtnNm.toLowerCase() == "pdf") {
        
        var voRow = app.lookup("dsFile").getRow(0);
        
        if (!voRow) return false;
        var voRowData = voRow.getRowData();
        
        /**@type String*/
        //var vsFilePath = voRowData["STRG_COURS_NM"]; //파일경로 
        var vsFileNm = voRowData["STRG_FILE_NM"]; //파일명
        var vsAtfino = voRowData["ATFINO"];
        var vsMngSn = voRowData["MNG_SN"];
        var vsServerFileNm = voRowData["STRG_FILE_NM"];
        
        // 톰캣 서버에서 설정한 path 경로에 따라 변경되야함        
        //vsFilePath = vsFilePath.replace("C:/development/fileupload", "/filepath");
        //vsFilePath = vsFilePath.replace("C:\\development\\fileupload", "/uploadfiles");
        //var strFilePath = vsFilePath + vsFileNm;
        
        //strFilePath = contextPath + strFilePath.replace("/nas_data/", "/uploadfiles/").replace("C:/development/fileupload/", "/uploadfiles/").replace("C:\\development\\fileupload\\", "/uploadfiles/").replace(/\\/g, "/");
        var strFilePath = util.File.makePreviewURLWeb(app, voRowData["REAL_FILE_NM"], vsAtfino, vsMngSn, vsServerFileNm, "pdfPreview");
        
        var udcPdfViewer = new udc.cmn.cmnPdfViewer("udcPdfViewer");
        udcPdfViewer.setAppProperty("fileUrl", strFilePath);
        
        app.getRootAppInstance().floatControl(udcPdfViewer, {
            top: "0px",
            bottom: "0px",
            left: "0px",
            right: "0px"
        });
        
    } else if (strFileExtnNm.toLowerCase() == "jpg" || strFileExtnNm.toLowerCase() == "jpeg" || strFileExtnNm.toLowerCase() == "gif" || strFileExtnNm.toLowerCase() == "png") {
        
        var voRow = app.lookup("dsFile").getRow(0);
        
        if (!voRow) return false;
        var voRowData = voRow.getRowData();
        
        //**@type String*/
        //var vsFilePath = voRowData["STRG_COURS_NM"]; //파일경로 
        var vsFileNm = voRowData["STRG_FILE_NM"]; //파일명
        var vsAtfino = voRowData["ATFINO"];
        var vsMngSn = voRowData["MNG_SN"];
        var vsServerFileNm = voRowData["STRG_FILE_NM"];
    
        // 톰캣 서버에서 설정한 path 경로에 따라 변경되야함        
        //vsFilePath = vsFilePath.replace("C:/development/fileupload", "/filepath");
        //vsFilePath = vsFilePath.replace("C:\\development\\fileupload", "/uploadfiles");
        
        //var strFilePath = vsFilePath + vsFileNm;
               
        //strFilePath = contextPath + strFilePath.replace("/nas_data/", "/uploadfiles/").replace("C:/development/fileupload/", "/uploadfiles/").replace("C:\\development\\fileupload\\", "/uploadfiles/").replace(/\\/g, "/");
        strFilePath = util.File.makePreviewURLWeb(app, voRowData["REAL_FILE_NM"], vsAtfino, vsMngSn, vsServerFileNm, "imagePreview");
        
        //console.log("미리보기 URL", strFilePath);
        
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
        
    } else {
        alert("미리보기가 불가능한 파일입니다.");
    }
    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
    var vsAttcFileNo = app.getAppProperty("atfino");
    var vsAtcmflClNm = app.getAppProperty("atcmflClNm");   
}