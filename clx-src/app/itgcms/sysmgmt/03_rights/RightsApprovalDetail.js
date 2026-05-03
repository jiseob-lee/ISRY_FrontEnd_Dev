/************************************************
 * @파일명 : RightsApprovalDetail.js
 * @프로그램명 :  
 * @작성자 : Myeong.Jae.Cheol
 * @작성일자: 2023. 2. 21. 오후 1:52:13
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
 * 상세 조회 서브미션 호출
 * 
 * @param psType - 화면 CRUD 모드(승인 및 반려는 'CREATE' 구분값 넘김)
 */
function doDetails(psType) {
    // 상세 조회 서브미션 호출
    util.Submit.send(app, "subDetails", function(pbSuccess){
        if(pbSuccess) {
            var vcFormLayout = app.lookup("grpAppvDtl").getLayout();
            
            var dsDtlAuthAply = app.lookup("dsDtlAuthAply");
            var row = dsDtlAuthAply.getRow(0);
            
            // 단위업무 메뉴권한 신청 목록 설정
            var untTaskwkMenuAuthrtCn = row.getValue("UNT_TASKWK_MENU_AUTHRT_CN");
            if (!ValueUtil.isNull(untTaskwkMenuAuthrtCn)) {
                var untTaskwkMenuAuthrtData = JSON.parse(untTaskwkMenuAuthrtCn);
                if (untTaskwkMenuAuthrtData) {
                    /** @type Array */
                    var voItems = untTaskwkMenuAuthrtData.items;
                    if (voItems) {
                        // 단위업무 메뉴권한 신청 체크 내용
                        var vaChkUntTaskwkMenuAuthr = [];
                        voItems.forEach(function(item) {
                            var code = item["UNT_TASKWK_SE_CD"];
                            vaChkUntTaskwkMenuAuthr.push(code);
                        });
                        console.log(vaChkUntTaskwkMenuAuthr);
                        app.setAppProperty("untTaskwkMenuAuthrtChk", vaChkUntTaskwkMenuAuthr.join(","));
                    }
                }
            }
            
            // 승인유형에 따른 처리
            var aprvSttsSeCd = row.getValue("APRV_STTS_SE_CD");
            console.log("=== aprvSttsSeCd: " + aprvSttsSeCd);
            
            // 반려 사유 표시 조건 설정
            var vcGrpAplyDtlLayout = app.lookup("grpAplyDtl").getLayout();
            if (aprvSttsSeCd == "3") {
                vcGrpAplyDtlLayout.setRowVisible(4, true);
            } else {
                vcGrpAplyDtlLayout.setRowVisible(4, false);
            }
            
            // 신청유형에 따른 처리
            var aplyTypeSeCd = row.getValue("APLY_TYPE_SE_CD");
            console.log("=== aplyTypeSeCd: " + aplyTypeSeCd);
            
            if (psType == "CREATE") {
                // 승인 요청 파라메터 맵으로 복사
                app.lookup("dmAprvParam").build({
                    "APLY_SN" : row.getValue("APLY_SN"),
                    "APLY_TYPE_SE_CD" : row.getValue("APLY_TYPE_SE_CD"),
                    "UNT_TASKWK_SE_CD" : row.getValue("UNT_TASKWK_SE_CD"),
                    "UNT_TASKWK_MENU_AUTHRT_CN" : row.getValue("UNT_TASKWK_MENU_AUTHRT_CN"),
                    "ADDTNG_CHG_INST_NO" : row.getValue("ADDTNG_CHG_INST_NO"),
                    "ADDTNG_CHG_OGDP_DEPT_CD" : row.getValue("ADDTNG_CHG_OGDP_DEPT_CD"),
                    "ADDTNG_CHG_OGDP_DEPT_NM" : row.getValue("ADDTNG_CHG_OGDP_DEPT_NM"),
                    "ADDTNG_CHG_JBPS_SE_CD" : row.getValue("ADDTNG_CHG_JBPS_SE_CD"),
                    "ADDTNG_CHG_JBPS_NM" : row.getValue("ADDTNG_CHG_JBPS_NM"),
                });
                console.log(app.lookup("dmAprvParam").getDatas());
                
                // 승인 데이터 맵으로 복사
                app.lookup("dmInstAuthAprv").build({
                    "USER_ID" : row.getValue("USER_ID"),
                    "INST_NO" : row.getValue("APLY_INST_NO"),
                    "GROUP_AUTHRT_SE_CD" : row.getValue("GROUP_AUTHRT_SE_CD"),
                    "AUTHRT_SE_CD" : row.getValue("AUTHRT_SE_CD"),
                    "SYS_MNGR_YN" : row.getValue("SYS_MNGR_YN"),
                });
                console.log(app.lookup("dmInstAuthAprv").getDatas());
                
                // 반려 데이터 맵으로 복사
                util.DataMap.setValue(app, "dmRejectAuthAply", "APLY_SN", row.getValue("APLY_SN"));
                
                // 승인관리자 정보 미표시
                vcGrpAplyDtlLayout.setRowVisible(2, false);
            } else {
                // 신청취소 버튼 노출 조건 설정
                if (aprvSttsSeCd == "0" || aprvSttsSeCd == "1") {   // 요청 또는 대기 상태
                    util.Control.setEnable(app, true, "btnCancel");
                    
                    // 권한 요청 취소 데이터 맵으로 복사
                    util.DataMap.setValue(app, "dmAplyCancel", "APLY_SN", row.getValue("APLY_SN"));
                    
                    // 승인관리자 정보 미표시
                    vcGrpAplyDtlLayout.setRowVisible(2, false);
                } else {    // 승인 또는 반려 상태
                    util.Control.setEnable(app, false, "btnCancel");
                    
                    // 승인관리자 정보 표시 (승인자, 승인/반려일자등)
                    if (aprvSttsSeCd == "2") {
                        app.lookup("optAprvDate").text = "승인처리일자";
                    } else if (aprvSttsSeCd == "3") {
                        app.lookup("optAprvDate").text = "반려처리일자";
                    }
                    
                    // 취소상태가 아닌경우만
                    if (aprvSttsSeCd != "9") {
                        vcGrpAplyDtlLayout.setRowVisible(2, true);    
                    }
                }
            }
            
            // 파일 다운로드 첨부파일 설정
            var atfino = util.DataSet.getValue(app, "dsDtlAuthAply", 0, "ATFINO");
            if (ValueUtil.isNull(atfino)) {
                util.Control.setEnable(app, false, "cmnfiledown1");
            } else {
                var cmnsinglefileupload = app.lookup("cmnsinglefileupload1");
                cmnsinglefileupload.setAppProperty("atcmflClNm", "기관 권한 신청서");
                cmnsinglefileupload.callAppMethod("getFiles", setAtchFileInfo);
                
                util.Control.setEnable(app, true, "cmnfiledown1");
            }
            
            // 첨부파일 Layout 영역 표시
            var vcAtchFileLayout = app.lookup("grpAtchFile").getLayout();
            vcAtchFileLayout.setRowVisible(0, true);
            
            if (aplyTypeSeCd == "01" || aplyTypeSeCd == "02") { //총괄관리자 및 기관관리자
                // 단위업무 메뉴 권한 표시 조건 (여가부/중앙관리기관:한국청소년상담복지개발원/시도 시군구 수행기관:도청 시청 군청 구청)
                if (_isUntTaskwkMenuAuthrtEnabled(row)) {
                    vcFormLayout.setRowVisible(3, true);
                } else {
                    vcFormLayout.setRowVisible(3, false);
                }
            } else if(aplyTypeSeCd == '05'){
                //단위업무메뉴신청
                 vcFormLayout.setRowVisible(3, true);
            } else if(aplyTypeSeCd == '06'){
                //기관변경신청
                vcFormLayout.setRowVisible(6, true);
            }else if(aplyTypeSeCd == '07'){
                //기관추가신청
                vcFormLayout.setRowVisible(5, true);
            }
            
            // 추가 권한 옵션 영역 숨기기
            if (aplyTypeSeCd == "06" || aplyTypeSeCd == "07" || aplyTypeSeCd == "08") {
                // 기관변경신청, 기관추가신청, 기관삭제신청
                vcFormLayout.setRowVisible(4, false);
            } else {
                vcFormLayout.setRowVisible(4, true);
            }
            
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 승인 처리 서브미션 호출
 */
function doApproval(){
    // 승인 처리 서브미션 호출
    util.Submit.send(app, "subApproval", function(pbSuccess){
        if(pbSuccess){
            var subApproval = app.lookup("subApproval");
            var resultYn = subApproval.getMetadata("RESULT_OK");
            var resultMsg = "";
            if (resultYn == "N") {
                resultMsg = subApproval.getMetadata("RESULT_MSG");
            } else {
                resultMsg = "해당 사용자의 권한 승인이 완료되었습니다.";
            }
            
            util.Msg.alert(app, resultMsg ? resultMsg : "ERR-SRV", null, function() {
                if (resultYn == "Y") {
                    app.close({
                        "reload" : "OK"
                    });
                }
            });
        }
    });
}

/**
 * 반려 처리 서브미션 호출
 */
function doReject(){
    // 반려 사유 미입력 확인
    var vsRjctCsCn = util.DataMap.getValue(app, "dmRejectAuthAply", "RJCT_CS_CN");
    if (ValueUtil.isNull(vsRjctCsCn)) {
        util.Msg.alert(app, "반려 사유가 입력되어 있지 않습니다!", null, function() {
            
        }, "알림");
        return;
    }
    
    // 반려 처리 서브미션 호출
    util.Submit.send(app, "subReject", function(pbSuccess){
        if(pbSuccess){
            var subReject = app.lookup("subReject");
            var resultYn = subReject.getMetadata("RESULT_OK");
            var resultMsg = "";
            if (resultYn == "N") {
                resultMsg = subReject.getMetadata("RESULT_MSG");
            } else {
                resultMsg = "해당 사용자의 권한이 반려 처리 되었습니다.";
            }
            
            util.Msg.alert(app, resultMsg ? resultMsg : "ERR-SRV", null, function() {
                if (resultYn == "Y") {
                    app.close({
                        "reload" : "OK"
                    });
                }
            });
        }
    });
}

/**
 * 신청 취소 처리 서브미션 호출
 */
function doCancel(){
    // 권한 요청 취소 파라메터 Validation
    var vsAplySnVal = util.DataMap.getValue(app, "dmAplyCancel", "APLY_SN");
    if (ValueUtil.isNull(vsAplySnVal)) {
        util.Msg.alert(app, "권한 요청 취소 필수 파라메터 값이 없습니다!", null, function() {
            
        }, "알림");
        return;
    }
    
    // 취소 처리 서브미션 호출
    util.Submit.send(app, "subCancel", function(pbSuccess){
        if(pbSuccess){
            var subReject = app.lookup("subCancel");
            var resultYn = subReject.getMetadata("RESULT_OK");
            var resultMsg = "";
            if (resultYn == "N") {
                resultMsg = subReject.getMetadata("RESULT_MSG");
            } else {
                resultMsg = "해당 사용자의 권한 신청이 취소 처리 되었습니다.";
            }
            
            util.Msg.alert(app, resultMsg ? resultMsg : "ERR-SRV", null, function() {
                if (resultYn == "Y") {
                    app.close({
                        "reload" : "OK"
                    });
                }
            });
        }
    });
}

/**
 * 반려 팝업 호출
 * 
 * @param pfCallback - 콜백 함수 (Optional)
 */
function openRejectPopup(pfCallback){

    var appId = "app/itgcms/common/popup/CmmnInputCausePopup";
    
    //팝업 호출 파라메터
    var initValue = {
        "param" : {
            "causeTitle" : "반려 사유",
            "causeDesc" : "반려 사유를 정확히 입력해야 합니다.",
            "causeMaxLen" : "2000"  // 사유입력 최대 길이 (DB 칼럼 길이)
        }
    };
    
    util.Dialog.open(app, appId, "권한 신청 반려 사유 입력", 530, 360, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            /** @type cpr.data.DataMap */
            util.DataMap.setValue(app, "dmRejectAuthAply", "RJCT_CS_CN", returnValue.getValue("CS_TXT"));
            console.log("=== dmRejectAuthAply: ", app.lookup("dmRejectAuthAply").getDatas());
            
            if (typeof pfCallback == "function") {
                pfCallback();
            }
        }
               
    }, initValue);  
}

/**
 * 화면 CRUD에 따른 기능 처리
 * @param {"CREATE" | "UPDATE" |"READ"} psType 상세 표시 타입
 */
function setCrud(psType){
    
    if (psType == "CREATE"){
        util.Control.setVisible(app, true,  ["btnReject", "btnApproval"]);  //반려, 승인
        util.Control.setVisible(app, false,  ["btnClose", "btnCancel"]);  //닫기, 신청취소
    } else if (psType == "READ"){
        // 관리자 유무 판명하여, 관리자가 아닌 신청자로 진입했을 때, 신청취소 노출처리
        var vbIsAdmin = app.getAppProperty("isAdmin");
        if (vbIsAdmin) {
            util.Control.setVisible(app, false,  ["btnReject", "btnApproval", "btnCancel"]);  //반려, 승인, 신청취소
            util.Control.setVisible(app, true,  ["btnClose"]);  //닫기
        } else {
            util.Control.setVisible(app, false,  ["btnReject", "btnApproval"]);  //반려, 승인
            util.Control.setVisible(app, true,  ["btnClose", "btnCancel"]);  //닫기, 신청취소
        }
    }
}


/**
 * 권한 신청서 첨부파일 정보 설정
 */
function setAtchFileInfo() {
    // 파일 업로드 컴포넌트에서 파일 정보 추출
    var cmnsinglefileupload = app.lookup("cmnsinglefileupload1");
    var strAtfino = cmnsinglefileupload.callAppMethod("getAtfino");
    var strMngSn = cmnsinglefileupload.callAppMethod("getMngSn");
    var strServerFileNm = cmnsinglefileupload.callAppMethod("getServerFileNm");
    var strFileNm = cmnsinglefileupload.callAppMethod("getStrFileNm");
    
    var vaFileInfo = cmnsinglefileupload.getAllFileDataInfo();
    console.log(vaFileInfo);
    if (vaFileInfo && vaFileInfo.length > 0) {
        var voFileInfo = vaFileInfo[0];
        
        /**@type String*/
        var vsFilePath = voFileInfo["STRG_COURS_NM"]; //파일경로 
        var vsFileNm = voFileInfo["STRG_FILE_NM"]; //파일명
        var vsRealFileNm = voFileInfo["REAL_FILE_NM"]; //실제파일명 
        
        // 톰캣 서버에서 설정한 path 경로에 따라 변경되야함        
        //vsFilePath = vsFilePath.replace("C:/development/fileupload", "/filepath");
        //var strFilePath = vsFilePath + vsFileNm;
        //var strFile = vsFilePath + vsFileNm;
        
        // 파일 다운로드 파라메터 설정
        app.lookup("dmFileDownParam").build({
           "atfino" : strAtfino,
           "mngSn" : strMngSn,
           "serverFilename" : vsFileNm,
           "file" : "",
           "filename" : vsRealFileNm,
        });
        
        console.log(app.lookup("dmFileDownParam").getDatas());    
    }
}

/**
 * 단위업무 메뉴권한 활성화 여부 체크
 * 
 * @param   {cpr.data.IDataRow}   voRow - 선택된 로우
 * @return {Boolean} 활성화 여부
 */
function _isUntTaskwkMenuAuthrtEnabled(voRow) {
    
    // 단위업무 메뉴신청 표시 조건 (여가부/중앙관리기관:한국청소년상담복지개발원/시도 시군구 수행기관:도청 시청 군청 구청)
    var vsInstTypeSeCd = voRow.getValue("APLY_INST_TYPE_SE_CD");
    var vsUntTaskwkSeCd = voRow.getValue("UNT_TASKWK_SE_CD");
    var vsInstNm = voRow.getValue("APLY_INST_NM");
    
    if (vsInstTypeSeCd == "1" /* 여성가족부 */
            || (vsInstTypeSeCd == "4" /* 중앙관리기관 */ && vsInstNm == "한국청소년상담복지개발원")
            || (vsUntTaskwkSeCd == "U01" /* 지자체청소년안전망 */ 
                && (vsInstTypeSeCd == "5" || vsInstTypeSeCd == "8"))   /* 시도 및 시군구 수행기관 */
    ) {
        return true;
    }
    return false;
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
    
    if(voInitValue){
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        // 관리자 유무 설정
        app.setAppProperty("isAdmin", voInitValue.isAdmin);
        
        // 화면 CRUD 모드 설정
        setCrud(voInitValue.type);
        
        //OnLoad 서브미션 호출
        util.Submit.send(app, "subOnload", function(pbSuccess){
            if(pbSuccess) {
                // 검색조건값 설정
                util.DataMap.setValue(app, "dmSearch", "APLY_SN", voInitValue.aplySn);
                util.DataMap.setValue(app, "dmSearch", "USER_ID", voInitValue.userId);                
                // 초기데이터 OnLoad - 사용자 권한 신청 내역 조회
                doDetails(voInitValue.type);
            }
        });
    }
}

/*
 * "승인" 버튼(btnApproval)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnApprovalClick(e){
    var btnApproval = e.control;
    
    // 승인 처리 요청
    util.Msg.confirm(app, "권한 승인 처리 하시겠습니까?", null, doApproval, "알림");
}

/*
 * "반려" 버튼(btnReject)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRejectClick(e){
    var btnReject = e.control;
    
    // 반려 사유 입력 팝업 호출
    openRejectPopup(doReject);
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    app.close();
}

/*
 * "신청취소" 버튼(btnCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCancelClick(e){
    var btnCancel = e.control;
    
    // 승인 처리 요청
    util.Msg.confirm(app, "권한 승인 요청에 대한 취소 처리 하시겠습니까?", null, doCancel, "알림");
}

/*
 * 루트 컨테이너에서 before-unload 이벤트 발생 시 호출.
 * 앱이 언로드되기 전에 발생하는 이벤트 입니다. 취소할 수 있습니다.
 */
function onBodyBeforeUnload(e){
    //console.log("=== onBodyBeforeUnload");
    
    if (app.getHost().returnValue == null) {
        //alert('닫기(X) 버튼 클릭!');
        // 신청승인관리 목록에서 진입시 close 이벤트에서 목록 reload 하도록 처리
        var isAdmin = app.getAppProperty("isAdmin");
        if (isAdmin) {
            app.getHost().returnValue = { "reload" : "OK" };
        }
        
        app.close();
        e.preventDefault();
    }
}
