/************************************************
 * @파일명 : trprPhotoRegPop.js
 * @프로그램명 :  
 * @작성자 : Lee.Seung.Yeon
 * @작성일자: 2022. 10. 14. 오전 10:01:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//날짜설정
var vsFormat = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat); // 오늘일자
var vsToday = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)

var vsAtfino = null;
var vsPrcsSe = null;

var mbIsClose = false;
//=================================================================================
// [Function]
//=================================================================================

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue) {
        vsAtfino = voInitValue.ATFINO; //파일첨부번호
        vsPrcsSe = voInitValue.PRCS_SE; //처리구분(READ:사진만 확인가능, WRITE:사진등록 가능)
        
        util.DataMap.clear(app, "dmPicPhoto");
        util.DataMap.setValue(app, "dmPicPhoto", "ATFINO", vsAtfino);
        
        if (vsPrcsSe != "WRITE") {
            app.lookup("grpData").getLayout().setRowVisible(2, true);
            app.lookup("grpData").getLayout().setRowVisible(3, false);
            app.getContainer().getLayout().setRowVisible(1, false);
            
        } else {
            app.lookup("grpData").getLayout().setRowVisible(2, false);
            app.lookup("grpData").getLayout().setRowVisible(3, true);
            app.getContainer().getLayout().setRowVisible(1, true);
        }
        
        if (!ValueUtil.isNull(vsAtfino)) {
            // 파일 조회 후 이미지 로드
            var vcFileUpload = app.lookup("cmnsinglefileupload");

            vcFileUpload.getFiles(function() {
                var vaFiles = vcFileUpload.getFileList();
                if (vaFiles.length == 0) return;
                var voFile = vaFiles[0];
            
                var vsFileNm = vcFileUpload.getStrFileNm(); //파일명
                //var vsAtfino1 = vcFileUpload.getAtfino();
                var vsMngSn = vcFileUpload.getMngSn();
                var vsServerFileNm = vcFileUpload.getServerFileNm();
    
                var strFilePath = util.File.makePreviewURL(app, vsFileNm, vsAtfino, vsMngSn, vsServerFileNm, "");

                if (voFile.constructor.name == "UploadedFile" || voFile.constructor.name == "i") { // 업로드 파일인 경우
                    if (voFile.type.toUpperCase() == "JPG" || voFile.type.toUpperCase() == "JPEG" || voFile.type.toUpperCase() == "PNG") {
                        // 업로드 파일인 경우            
                        //var filePath = voFile.getProperty("filePath");
                        var vcChildImg = app.lookup("img1");
                        //vcChildImg.src = filePath;
                        vcChildImg.src = strFilePath
                        app.lookup("optFileView").value = voFile.name;
                    }
                }
            });
        }
    }
    
    util.Control.redraw(app, "grpData");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    
    var btnSave = e.control;
    
    var vcFileUpload = app.lookup("cmnsinglefileupload"); // 첨부파일
    vcFileUpload.send(function() {
        util.Msg.notify(app, "INF-M000", "사진이 정상적으로 업로드되었습니다.");
        
        vcFileUpload.getFiles(function() {
            var vaFiles = vcFileUpload.getFileList();
            if (vaFiles.length == 0) return;
            var voFile = vaFiles[0];
            if (voFile.constructor.name == "UploadedFile" || voFile.constructor.name == "i") { // 업로드 파일인 경우
                if (voFile.type.toUpperCase() == "JPG" || voFile.type.toUpperCase() == "JPEG" || voFile.type.toUpperCase() == "PNG") {
                    // 업로드 파일인 경우
                    var filePath = voFile.getProperty("filePath");
                    var vcChildImg = app.lookup("img1");
                    vcChildImg.src = filePath;
                }
            }
        });
    });
}

/*
 * 사용자 정의 컨트롤에서 before-file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 before-file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileuploadBeforeFileChange(e) {
    
    var cmnsinglefileupload = e.control;
    
    var vaFileNewNm = e.newValue.split(".");
    var vsFileExtn = vaFileNewNm[vaFileNewNm.length - 1];
    
    // 이미지 파일 확장자 유효성 체크
    if (!ValueUtil.isNull(vsFileExtn)) {
        var vsUcFileExtn = vsFileExtn.toUpperCase();
        if (vsUcFileExtn != "JPG" && vsUcFileExtn != "PNG" && vsUcFileExtn != "JPEG") {
            util.Msg.alert(app, "이미지 파일만 등록 가능합니다.");
            e.preventDefault();
        }
    }
}

/*
 * 사용자 정의 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileuploadFileChange(e) {
    
    var cmnsinglefileupload = e.control;
    
    // 신규로 파일을 등록할 경우 이미지 미리보기
    var vaNewFile = cmnsinglefileupload.getFileList();
    
    if (vaNewFile.length == 0) return false;
    
    if (vaNewFile[0].type.split("/")[0] == "image") {
        var imgFile = vaNewFile[0];
        var vcChildImg = app.lookup("img1");
        
        var reader = new FileReader();
        reader.onload = function(e) {
            vcChildImg.src = e.target.result;
        }
        reader.readAsDataURL(imgFile);
    }
}

/*
 * 사용자 정의 컨트롤에서 file-clear 이벤트 발생 시 호출.
 * 파일 인풋에서 clear 이벤트 발생 시 호출.
 */
function onCmnsinglefileuploadFileClear(e) {
    
    var cmnsinglefileupload = e.control;
    
    app.lookup("optFileView").value = "";
    app.lookup("img1").src = "";
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e) {
    
    // before-unload 이벤트에서 추가 처리함
    app.close();
}

/*
 * 루트 컨테이너에서 before-unload 이벤트 발생 시 호출.
 * 앱이 언로드되기 전에 발생하는 이벤트 입니다. 취소할 수 있습니다.
 */
function onBodyBeforeUnload(e) {
    
    var voInitValue = app.getHostProperty("initValue");
    vsPrcsSe = voInitValue.PRCS_SE; //처리구분(READ:사진만 확인가능, WRITE:사진등록 가능)
    
    if (vsPrcsSe == "WRITE" && app.lookup("cmnsinglefileupload").isFileModified()) {
        if (mbIsClose) {
            return;
        } else {
            e.preventDefault();
            util.Msg.confirm(app, "대상자 사진에 변경사항이 있습니다.\n저장하지 않고 닫으시겠습니까?", null, function() {
                mbIsClose = true;
                app.close({
                    atfino: app.lookup("dmPicPhoto").getValue("ATFINO")
                });
            });
        }
    } else {
        app.close({
            atfino: app.lookup("dmPicPhoto").getValue("ATFINO")
        });
    }
}