/************************************************
 * @파일명 : linkTrprRqst.js
 * @프로그램명 :  
 * @작성자 : TaesooSong
 * @작성일자: 2022. 7. 28. 오후 1:37:23
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var menuValue;
var vsFormat      = app.getAppProperty("format");
var vsToday       = moment().subtract(0, "months").format("YYYYMMDD");      // 오늘일자(YYYYMMDD)
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명
var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자명
var instNo        = util.Auth.getUserInfo(app, "INST_NO");                  // 사용자 기관번호

var sRqstAplYn    = "";         /* 의뢰신청여부*/
var sRcptSeCd     = "";         /* 접수구분코드*/
var msCrudType    = "READ";
var rtnVal;
var callback;

var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");   

var mdfcnButton   = ""; // 수정권한 
var delButton     = ""; // 삭제권한 
//=================================================================================
// [Function]
//=================================================================================

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    if (psType == "READ") {
        msCrudType = "READ";
        util.Control.setReadOnly(app, true, ["grp1"]);
        util.Control.setVisible(app, false , ["btnSelect", "btnRestore"]); // 저장, 취소
        //util.Control.setVisible(app, false, "btnDscsnUneart"); // 대상자등록
        // 서비스제공의뢰 SEB400 의뢰신청여부
        if ("N" == sRqstAplYn){ // 의뢰신청여부
            util.Control.setVisible(app, true , ["btnUpdate", "btnDel"]); // 수정, 삭제
            util.Control.setVisible(app, true, "btnDscsnUneart2");                  // 의뢰신청
            util.Control.setVisible(app, false, "btnDscsnUneart3");                  // 의뢰신청취소
            
        } else if("Y" == sRqstAplYn){
            util.Control.setVisible(app, false , ["btnDel"]);       // 삭제
            // 서비스제공접수 SEB420 접수구분코드
            /* 접수구분코드 ( 의뢰신청 : 11, 의뢰신청취소 : 12, 접수승인 : 21, 접수승인취소 : 22, 반려 : 30, 타기관이송 : 40)*/
            /*
            if("11" == sRcptSeCd){
                util.Control.setVisible(app, true , ["btnUpdate", "btnRestore"]);       // 수정, 취소                
                util.Control.setVisible(app, true, "btnDscsnUneart3");                  // 의뢰신청
            }else{
                util.Control.setVisible(app, false, ["btnDscsnUneart2", "btnDscsnUneart3"]);    // 의뢰신청, 의뢰신청 취소
            }
            */
            if("21" == sRcptSeCd || "40" == sRcptSeCd){ // 접수승인, 타기관이송
                util.Control.setVisible(app, false , ["btnUpdate", "btnRestore"]);       // 수정, 취소                
                util.Control.setVisible(app, false, ["btnDscsnUneart2", "btnDscsnUneart3"]);    // 의뢰신청, 의뢰신청 취소
            }else{
                util.Control.setVisible(app, true , ["btnUpdate"]);       // 수정, 취소
                util.Control.setVisible(app, false , ["btnRestore"]);       // 수정, 취소
                if("11" == sRcptSeCd || "22" == sRcptSeCd){ // 의뢰신청 : 11, 접수승인취소 : 22
                    util.Control.setVisible(app, true, "btnDscsnUneart3");                  // 의뢰신청 취소
                    util.Control.setVisible(app, false, "btnDscsnUneart2");                  // 의뢰신청 취소
                } else {
                    util.Control.setVisible(app, false, "btnDscsnUneart3");                  // 의뢰신청 취소
                    util.Control.setVisible(app, true, "btnDscsnUneart2");                  // 의뢰신청 취소
                }
            }
        }
    } else {
        util.Control.setReadOnly(app, false, ["grp1"]);
        if (psType == "CREATE") {
            
            msCrudType = "CREATE";
            util.Control.setVisible(app, true, "btnDscsnUneart");   
            util.Control.setVisible(app, true , ["btnSelect"]);
            util.Control.setVisible(app, false , ["btnUpdate", "btnRestore", "btnDel"]);
             
        } else if (psType == "UPDATE") {
            
            msCrudType = "UPDATE";
            util.Control.setVisible(app, true , ["btnSelect", "btnRestore"]);            // 저장, 취소
            util.Control.setVisible(app, false , ["btnUpdate"]);         // 수정
            //util.Control.setVisible(app, false, "btnDscsnUneart");   
            if(sRcptSeCd != null){ // 의뢰미신청
                util.Control.setReadOnly(app, true, ["com_TRPR_NM", "cmb7"]);
            }
        }
    }
    if(sRcptSeCd == null){ // 의뢰미신청
        util.Control.setVisible(app, true , ["btnDel"]);         // 수정, 취소
    }
    
    if(mdfcnButton != "Y"){ // 수정 권한 없음
        util.Control.setVisible(app, false , ["btnUpdate"]);
    }
    if(delButton != "Y"){ // 삭제 권한 없음
        util.Control.setVisible(app, false , ["btnDel"]);
    }
    util.Control.redraw(app, "grp1");
    util.Control.redraw(app, "grpFltBtns");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onCom_RCPT_PIC_NMSearch(e) {
    var com_RCPT_PIC_NM = e.control;
    var initValue = { "MENU_VALUE" : menuValue };
    var appid = "app/itgcm/bizcmmns/popup/trprInfoInqPop";
    var headerTitle = "대상자정보 조회";
    var width = 1280;
    var height = 600;
    var voInitValue = "";
    
    var voInitValue = "";
    var dmTrprInq = app.lookup("dmTrprInq");
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        console.log("voReturnVal = ", voReturnVal);
        if (!ValueUtil.isNull(voReturnVal)) {
            util.Control.setValue(app, "com_TRPR_NM", voReturnVal["TRPR_NM"]);
//            voReturnVal.copyToDataMap(dmTrprInq);
            var brthSxdc = "";
            if (!ValueUtil.isNull(voReturnVal["TRPR_BRTH_YMD"])){
                brthSxdc = voReturnVal["TRPR_BRTH_YMD"] + "(" + (voReturnVal["SXDC_SE_CD"] == "F" ? "여" : "남")+")";
            }
            app.lookup("dmSrvcPvsnRqst").setValue("RQST_TRPR_INFO_NM", voReturnVal["TRPR_NM"]);
            app.lookup("dmSrvcPvsnRqst").setValue("RQST_TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]);
            
            dmTrprInq.setValue("BRTH_SXDC", brthSxdc);
            dmTrprInq.setValue("TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]);
            app.lookup("dmSrvcPvsnRqst").setValue("INDV_IDNTFC_NO", voReturnVal["INDV_IDNTFC_NO"]);
            
            dmTrprInq.setValue("RRNO", voReturnVal["RRNO"]);
            dmTrprInq.setValue("CASE_MNG_NO", voReturnVal["CASE_MNG_NO"]);
            dmTrprInq.setValue("TRPR_TELNO", voReturnVal["TRPR_TELNO"]);
            dmTrprInq.setValue("EML_ADDR", voReturnVal["EML_ADDR"]);
            dmTrprInq.setValue("ZIP", voReturnVal["ZIP"]);
            dmTrprInq.setValue("PST_ADDR", voReturnVal["PST_ADDR"]);
            dmTrprInq.setValue("DADDR", voReturnVal["DADDR"]);
            dmTrprInq.setValue("MBL_TELNO", voReturnVal["MBL_TELNO"]);
            
            app.lookup("dmSrvcPvsnRqst").setValue("RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_SE_CD"]);
            app.lookup("dmSrvcPvsnRqst").setValue("RCPT_RQST_COURS_SE_NM", voReturnVal["RCPT_RQST_COURS_SE_NM"]);
            
            if(voReturnVal["RCPT_RQST_COURS_SE_CD"] == null || voReturnVal["RCPT_RQST_COURS_SE_CD"] == ""){
                app.lookup("comSearchInput2").readOnly = false;
            } else {
                app.lookup("comSearchInput2").readOnly = true;
            }
            
            app.lookup("grp2").redraw();
            app.lookup("grp4").redraw();
        }
        util.Control.redraw(app, "grpData");
    }, initValue);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput4Search2(e){
    var comSearchInput4 = e.control;
    
    // var appid = "app/itgcm/bizcmmns/popup/srvcResrceClPop";
    var appid = "app/itgcm/bizcmmns/popup/srvcResrcePop";
    var headerTitle = "자원제공서비스 조회";
    var width = 1500;
    var height = 760;
    var voInitValue = {"SRVC_YR" : "2022"};

    var dmSrvcPvsnRqst = app.lookup("dmSrvcPvsnRqst");
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            
            dmSrvcPvsnRqst.setValue("RESRCE_NO"       , voReturnVal["RESRCE_NO"]);
            dmSrvcPvsnRqst.setValue("PVSN_RESRCE_NM"  , voReturnVal["PVSN_RESRCE_NM"]);
            dmSrvcPvsnRqst.setValue("RSFR_INST_NM"    , voReturnVal["RSFR_INST_NM"]);
        }
        util.Control.redraw(app, "grp3");
    }, voInitValue);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput3Search(e){
    var comSearchInput3 = e.control;
    
    var initValue = { "LINK_UNT_TASKWK_SE_CD" : untTaskwk };
    var appid       = "app/itgcms/syscmmn/popup/WorkerSingle";
    var headerTitle = "의뢰 담당자 조회";
    var width       = 1200;
    var height      = 760;
    var voInitValue = "";  
    var dmSrvcPvsnRqst = app.lookup("dmSrvcPvsnRqst");
    var voInitValue = "";
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            dmSrvcPvsnRqst.setValue("RQST_INST_NM", voReturnVal.getValue("INST_NM"));
            dmSrvcPvsnRqst.setValue("RQST_INST_NO", voReturnVal.getValue("INST_NO"));
            dmSrvcPvsnRqst.setValue("CLINT_NM", voReturnVal.getValue("FLNM"));
            dmSrvcPvsnRqst.setValue("CLINT_NO", voReturnVal.getValue("MEMBER_NO"));
        }
        util.Control.redraw(app, "grp3");
    }, initValue);
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_RQST_INST_NMClick(e){
    var sipb_RQST_INST_NM = e.control;
    console.log();
    var sRcptUntTaskwkSeCd = app.lookup("dmSrvcPvsnRqst").getValue("RCPT_UNT_TASKWK_SE_CD");
    
    if (ValueUtil.isNull(sRcptUntTaskwkSeCd)){
        
        var psTitle = "의뢰대상기관";
        var psMsgId = "의뢰 단위업무구분을 선택 후 의뢰대상기관을 검색 바랍니다.";
        
        util.Msg.alert(app, psMsgId, null, function(){
            util.Control.setFocus(app, "cmb7");
        }, psTitle);
    } else {
        
        var appid       = "app/itgcms/syscmmn/popup/OrganizationView";
        var headerTitle = "의뢰 기관 조회";
        var width       = 940;
        var height      = 760;
        var initValue = { "LINK_UNT_TASKWK_SE_CD"   : sRcptUntTaskwkSeCd 
                        , "LINK_TYPE_SE_CD"         : app.getAppProperty("param") // 연계유형
        }; 
        
        var dmSrvcPvsnRqst = app.lookup("dmSrvcPvsnRqst");
        util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
            
            var dialog = e.control;
            var voReturnVal = dialog.returnValue;
            
            if (!ValueUtil.isNull(voReturnVal)) {
                 //단위시스템
                dmSrvcPvsnRqst.setValue("RCPT_INST_NO", voReturnVal.getValue("INST_NO")); 
                dmSrvcPvsnRqst.setValue("RCPT_INST_NM", voReturnVal.getValue("INST_NM")); 
                dmSrvcPvsnRqst.setValue("RCPT_UNT_TASKWK_SE_CD", voReturnVal.getValue("UNIT_CODE")); 
                dmSrvcPvsnRqst.setValue("RCPT_UNT_TASKWK_SE_NM", voReturnVal.getValue("UNIT_NM")); 
                if(!ValueUtil.isNull(voReturnVal.getValue("PIC_ENFSN_NO"))){
                    dmSrvcPvsnRqst.setValue("CLR_NM", voReturnVal.getValue("PIC_NM_ENCPT")); 
                    dmSrvcPvsnRqst.setValue("CLR_NO", voReturnVal.getValue("PIC_ENFSN_NO")); 
                }
                dmSrvcPvsnRqst.setValue("CLR_WRD_TELNO", voReturnVal.getValue("PIC_TELNO")); 
                dmSrvcPvsnRqst.setValue("CLR_MBL_TELNO_ENCPT", voReturnVal.getValue("PIC_MBL_TELNO_ENCPT")); 
                
                var str = voReturnVal.getValue("INST_NM");
                // 경찰서, 경찰청이란 단어가 있을 경우
                if(app.lookup("dmBaseParam").getValue("LINK_TYPE_SE_CD") == "01"){
                    if (str.indexOf("경찰서") > 0 || str.indexOf("경찰청") > 0) {
                        app.lookup("optTotal").visible = true;
                    } else {
                        app.lookup("optTotal").visible = false;
                    }
                }
            }
            util.Control.redraw(app, "grp9");
        }, initValue);    
    }
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_RQST_INST_NMClear(e){
    var sipb_RQST_INST_NM = e.control;
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
    var cmb3 = e.control;
    var grp3 = app.lookup("grp4");
    
    if ("Y" == app.lookup("cmb3").value) {
        grp3.getLayout().setRowVisible(2, true);
    } else {
        grp3.getLayout().setRowVisible(2, false);
        
    }
}
/*
  * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
  * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
  */
function onBodyPropertyChange(/* cpr.events.CPropertyChangeEvent */e){
     
    if(e.property == "type") {
        
        if(e.newValue == "READ") {
            
            msCrudType = "READ";
        }else if (e.newValue == "CREATE") {
            
            msCrudType = "CREATE"; 
            
        }
    }else if (e.property == "data"){
        
            rtnVal = e.newValue;
    }
    fn_setDtlCrud(msCrudType);    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    app.lookup("com_TRPR_NM").focus();
    
    var grp3 = app.lookup("grp4");
    var cmb6 = app.lookup("cmb6");

    var initValue = app.getAppProperty("data");
    if (initValue == null) {
       initValue = app.getHost().initValue;
    }
    var param = app.getAppProperty("param");
    menuValue = param;
    mdfcnButton = app.getAppProperty("mdfcnButton"); // 수정권한
    delButton = app.getAppProperty("delButton"); // 삭제권한
    var dmBaseParam = app.lookup("dmBaseParam");
    var dmSrvcPvsnRqst = app.lookup("dmSrvcPvsnRqst");
    var cmnsinglefileupload = app.lookup("cmnsinglefileupload");
    if (undefined != param) {
        app.lookup("cmb6").value = param;
        dmBaseParam.setValue("LINK_TYPE_SE_CD", param);
    }
    
    if (null != initValue) {
        // 최초로 넘겨주는 값.
        dmBaseParam.setValue("SRVC_PVSN_RQST_NO", initValue["SRVC_PVSN_RQST_NO"]);
        dmBaseParam.setValue("USER_ID", initValue["USER_ID"]);
        if (null != param) {
            dmBaseParam.setValue("LINK_TYPE_SE_CD", param);
        }else {
            dmBaseParam.setValue("LINK_TYPE_SE_CD", initValue["LINK_TYPE_SE_CD"]);
        }
        dmBaseParam.setValue("RQST_TRPR_INFO_NO", initValue["RQST_TRPR_INFO_NO"]);
        
        dmSrvcPvsnRqst.setValue("SRVC_PVSN_RQST_NO", initValue["SRVC_PVSN_RQST_NO"]);
        dmSrvcPvsnRqst.setValue("CLINT_NO", userId);
        dmSrvcPvsnRqst.setValue("CLINT_NM", userNm);
        
        dmSrvcPvsnRqst.setValue("CLR_NO", initValue["CLR_NO"]);
        dmSrvcPvsnRqst.setValue("HPE_SRVC_YN", initValue["HPE_SRVC_YN"]);
        dmSrvcPvsnRqst.setValue("LINK_TYPE_SE_CD", initValue["LINK_TYPE_SE_CD"]);
        // dmSrvcPvsnRqst.setValue("LINK_TYPE_SE_NM", initValue["LINK_TYPE_SE_NM"]);
        dmSrvcPvsnRqst.setValue("PRNMNT_USE_BGNG_HR", initValue["PRNMNT_USE_BGNG_HR"]);
        dmSrvcPvsnRqst.setValue("PRNMNT_USE_BGNG_YMD", initValue["PRNMNT_USE_BGNG_YMD"]);
        dmSrvcPvsnRqst.setValue("PRNMNT_USE_END_HR", initValue["PRNMNT_USE_END_HR"]);
        dmSrvcPvsnRqst.setValue("PRNMNT_USE_END_YMD", initValue["PRNMNT_USE_END_YMD"]);
        dmSrvcPvsnRqst.setValue("RCPT_INST_NM", initValue["RCPT_INST_NM"]);
        dmSrvcPvsnRqst.setValue("RCPT_INST_NO", initValue["RCPT_INST_NO"]);
        dmSrvcPvsnRqst.setValue("RCPT_RQST_COURS_SE_CD", initValue["RCPT_RQST_COURS_SE_CD"]);
        dmSrvcPvsnRqst.setValue("RCPT_SE_CD", initValue["RCPT_SE_CD"]);
        //dmSrvcPvsnRqst.setValue("RCPT_SE_NM", initValue["RCPT_SE_NM"]);
        dmSrvcPvsnRqst.setValue("RCPT_UNT_TASKWK_SE_CD", initValue["RCPT_UNT_TASKWK_SE_CD"]);
        dmSrvcPvsnRqst.setValue("RESRCE_NO", initValue["RESRCE_NO"]);
        dmSrvcPvsnRqst.setValue("RQST_APLY_YN", initValue["RQST_APLY_YN"]);
        dmSrvcPvsnRqst.setValue("RQST_CS_CN", initValue["RQST_CS_CN"]);
        dmSrvcPvsnRqst.setValue("RQST_DTL_CN", initValue["RQST_DTL_CN"]);
        //dmSrvcPvsnRqst.setValue("RQST_INST_NM", initValue["RQST_INST_NM"]);
        dmSrvcPvsnRqst.setValue("RQST_INST_NO", instNo);
        //dmSrvcPvsnRqst.setValue("RQST_TRPR_INFO_NM", initValue["RQST_TRPR_INFO_NM"]);
        dmSrvcPvsnRqst.setValue("RQST_TRPR_INFO_NO", initValue["RQST_TRPR_INFO_NO"]);
        dmSrvcPvsnRqst.setValue("RQST_YMD", initValue["RQST_YMD"]);
        dmSrvcPvsnRqst.setValue("TRMN_PRCS_YN", initValue["TRMN_PRCS_YN"]);
        
        var str = dmSrvcPvsnRqst.getValue("RCPT_INST_NM");
        // 경찰서, 경찰청이란 단어가 있을 경우 
        if (null != str && "" != str) {
            if (str.indexOf("경찰서") > 0 || str.indexOf("경찰청") > 0) {
                app.lookup("optTotal").visible = true;
            } else {
                app.lookup("optTotal").visible = false;
            }
        }
        
        if("" != initValue["ATFINO"] || undefined != initValue["ATFINO"]) {
            cmnsinglefileupload.setAppProperty("atfino", initValue["ATFINO"]);
            cmnsinglefileupload.setAppProperty("atcmflClNm", "0");
            cmnsinglefileupload.callAppMethod("getFiles");
        } else {
            cmnsinglefileupload.setAppProperty("atfino", "");
            cmnsinglefileupload.setAppProperty("atcmflClNm", "0");
            cmnsinglefileupload.callAppMethod("getFiles");
        }
    }
    
    // 최초 로드될 경우 서비스의뢰여부 관련 입력 내용 숨김 처리.
    if ("Y" == app.lookup("cmb3").value) {
        grp3.getLayout().setRowVisible(2, true);
    } else {
        grp3.getLayout().setRowVisible(2, false);
    }
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            // util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
            if(cmb6.value == undefined || cmb6.value == "") {
                cmb6.value = "01";
            }
            if (undefined != param) {
                cmb6.value = param;
            }
            if (cmb6.value == "01") {
                app.lookup("cmb2").value = "N";
                app.lookup("cmb2").readOnly = false;
            } else {
                app.lookup("cmb2").value = "N";
                app.lookup("cmb2").readOnly = true;
            }
            app.lookup("cmb3").value = "N";//서비스의뢰여부
            app.lookup("cmb5").value = "N";//의뢰신청여부
            if(!dmSrvcPvsnRqst.getValue('RQST_YMD')){
                dmSrvcPvsnRqst.setValue("RQST_YMD", vsToday);
            }
            if(param == "06"){
                dmSrvcPvsnRqst.setValue("RCPT_UNT_TASKWK_SE_CD", "U03");
            }
            dmSrvcPvsnRqst.setValue("RQST_UNT_TASKWK_SE_CD", untTaskwk);
            app.lookup("grp1").redraw();
            
            // 청소년 상담 의뢰 신청 parameter
            var linkBbscttEsntalNo = app.getAppProperty("linkBbscttEsntalNo");
            var linkBbscttTypeCd = app.getAppProperty("linkBbscttTypeCd");
            if(!ValueUtil.isNull(linkBbscttEsntalNo)){
                if(!ValueUtil.isNull(linkBbscttTypeCd)){ // 게시글 구분코드가 있으면 게시글
                    dmBaseParam.setValue("BBSCTT_ESNTAL_NO", linkBbscttEsntalNo);
                    dmBaseParam.setValue("BBSCTT_TYPE_SE_CD", linkBbscttTypeCd);
                } else { // 게시글 구분코드가 없으면 채팅상담
                    dmBaseParam.setValue("BBSCTT_ESNTAL_NO", linkBbscttEsntalNo);
                }
            }
            
            // 연계대상 단위업무 중 U06, U07, U08, U11, U14, U15 제외
            // RCPT_UNT_TASKWK_SE_CD 코드 중 ADDTNG_MNG_VALUE3이 Y인 것만
            var dsLinkUntTaskwk = app.lookup("dsLinkUntTaskwk");
            if(menuValue == "05"){ // 경찰청연계
                dsLinkUntTaskwk.setFilter("ADDTNG_MNG_VALUE2 == 'Y'");
            } else {
                dsLinkUntTaskwk.setFilter("ADDTNG_MNG_VALUE3 == 'Y'");    
            }
            
            
            /*
            // 연계의뢰대상 단위업무에서 청소년회복지원시설(U06), 청소년상담(U11)은 제외
            var dsLinkUntTaskwk = app.lookup("dsLinkUntTaskwk"); 
            var findU06 = dsLinkUntTaskwk.findFirstRow("CMMNS_CD_VALUE == 'U06'");
            dsLinkUntTaskwk.deleteRow(findU06.getIndex());
            var findU11 = dsLinkUntTaskwk.findFirstRow("CMMNS_CD_VALUE == 'U11'");
            dsLinkUntTaskwk.deleteRow(findU11.getIndex());
            // 연계의뢰대상 단위업무에서 업무공통(U14), 시스템관리(U15)는 제외
            var findU14 = dsLinkUntTaskwk.findFirstRow("CMMNS_CD_VALUE == 'U14'");
            dsLinkUntTaskwk.deleteRow(findU14.getIndex());
            var findU15 = dsLinkUntTaskwk.findFirstRow("CMMNS_CD_VALUE == 'U15'");
            dsLinkUntTaskwk.deleteRow(findU15.getIndex());
            */
            if(param == "06"){ // 교육청 연계신청
                // 교육청 연계신청은 학교밖만 가능
                app.lookup("dmSrvcPvsnRqst").setValue("RCPT_UNT_TASKWK_SE_CD", "U03");
                app.lookup("cmb7").readOnly = true;
            }
            
            if (undefined != initValue) {
                doList();
            } 
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput2Search(e){
    var comSearchInput2 = e.control;
    //ISRY_FrontEnd/clx-src/app/itgcm/bizcmmns/popup/rqstCoursPop.clx
    var dmSrvcPvsnRqst = app.lookup("dmSrvcPvsnRqst");
    
    var appid       = "app/itgcm/bizcmmns/popup/rqstCoursPop";
    var headerTitle = "의뢰경로구분 조회";
    var width       = 1200;
    var height      = 760;
    var voInitValue = "";  
    
    var voInitValue = "";
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            util.Control.setValue(app, "comSearchInput2", voReturnVal["RCPT_RQST_COURS_SE_NM"]);       
            dmSrvcPvsnRqst.setValue("RCPT_RQST_COURS_SE_NM", voReturnVal["RCPT_RQST_COURS_SE_NM"]);
            dmSrvcPvsnRqst.setValue("RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_SE_CD"]);
        }
        util.Control.redraw(app, "grp3");
    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb6SelectionChange2(e){
    var cmb6 = e.control;
    
    if (cmb6.value == "01") {
        app.lookup("cmb2").readOnly = false;
        //app.lookup("grp10").getLayout().setRowVisible(0, true);
        //app.lookup("grp10").getLayout().setRowVisible(1, false);
    } else if (cmb6.value == "05") {
        //app.lookup("grp10").getLayout().setRowVisible(0, false);
        //app.lookup("grp10").getLayout().setRowVisible(1, true);
        app.lookup("cmb2").value = "N";                
        app.lookup("cmb2").readOnly = true;
    }else {
        //app.lookup("grp10").getLayout().setRowVisible(0, true);
        //app.lookup("grp10").getLayout().setRowVisible(1, false);
        app.lookup("cmb2").value = "N";                
        app.lookup("cmb2").readOnly = true;
    }
}

/*
 * "대상자정보" 버튼(btnDscsnUneart)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDscsnUneartClick(e){
    var btnDscsnUneart = e.control;
    
    var btnTrprInsert = e.control;
    var dmSrvcPvsnRqst = app.lookup("dmSrvcPvsnRqst");
    var detailUrl    = "app/itgcm/bizcmmns/popup/trprInqInsertPop";
    var detailTtile  = "대상자 등록"
    var type         = "CREATE";  // 화면속성 설정
    var rqstTrprInfoNo = app.lookup("dmSrvcPvsnRqst").getValue("RQST_TRPR_INFO_NO"); // 의뢰대상자번호
    if(!ValueUtil.isNull(rqstTrprInfoNo)){
        type = "READ_ONLY";
    }
    var dmBaseParam = app.lookup("dmBaseParam"); 
    var voInitValue   = {"type" : type
                        ,"TRPR_INFO_NO" : rqstTrprInfoNo
                        };
    if ("05" == dmBaseParam.getValue("LINK_TYPE_SE_CD") || "06" == dmBaseParam.getValue("LINK_TYPE_SE_CD")) {
        voInitValue['LINK_TYPE'] = 'POLICE';
    }
                    
    util.Dialog.open(app, detailUrl, detailTtile, 1200, 800, function(e){
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if (! ValueUtil.isNull(voReturnVal)){
            // 대상자명 주민번호, 생년월일,성별, 대상자번호, 사례관리번호, 전화번호, 휴대전화번호, 이메일, 우편번호, 주소, 상세주소
            dmSrvcPvsnRqst.setValue("TRPR_NM"               , voReturnVal["TRPR_NM"]); //대상자명
            // dmSrvcPvsnRqst.setValue("RRNO", voReturnVal["RRNO"]); //주민번호
            dmSrvcPvsnRqst.setValue("TRPR_BRTH_YMD"         , voReturnVal["TRPR_BRTH_YMD"]); //생년월일
            dmSrvcPvsnRqst.setValue("SXDC_SE_CD"            , voReturnVal["SXDC_SE_CD"]); //성별
            dmSrvcPvsnRqst.setValue("TRPR_INFO_NO"          , voReturnVal["TRPR_INFO_NO"]); //대상자번호
            dmSrvcPvsnRqst.setValue("CASE_MNG_NO"           , voReturnVal["CASE_MNG_NO"]); //사례관리번호
            dmSrvcPvsnRqst.setValue("TRPR_TELNO"            , voReturnVal["TRPR_TELNO"]); //전화번호
            dmSrvcPvsnRqst.setValue("MBL_TELNO"             , voReturnVal["MBL_TELNO"]); //휴대전화번호
            dmSrvcPvsnRqst.setValue("EML_ADDR"              , voReturnVal["EML_ADDR"]); //이메일
            dmSrvcPvsnRqst.setValue("ZIP"                   , voReturnVal["ZIP"]); //우편번호
            dmSrvcPvsnRqst.setValue("PST_ADDR"              , voReturnVal["PST_ADDR"]); //주소
            dmSrvcPvsnRqst.setValue("DADDR"                 , voReturnVal["DADDR"]); //상세주소
            
            app.lookup("grp2").redraw();
        }
    }, voInitValue);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput5Search(e){
    var comSearchInput5 = e.control;
    
    var dmSrvcPvsnRqst = app.lookup("dmSrvcPvsnRqst");
    
    var appid       = "app/itgcms/syscmmn/popup/WorkerSingle";
    var headerTitle = "의뢰 대상기관 담당자 조회";
    var width       = 1200;
    var height      = 760;
    var voInitValue = "";
    // 2022-12-18 담당자 조회 시 단위업무 구분 코드 넘김. 강화영 매니저 요청
    var sRcptUntTaskwkSeCd = app.lookup("dmSrvcPvsnRqst").getValue("RCPT_UNT_TASKWK_SE_CD");
    var initValue = { "LINK_UNT_TASKWK_SE_CD" : sRcptUntTaskwkSeCd } ;
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            dmSrvcPvsnRqst.setValue("CLR_NM", voReturnVal.getValue("FLNM")); //대상자명       
            dmSrvcPvsnRqst.setValue("CLR_NO", voReturnVal.getValue("MEMBER_NO")); //대상자명       
            dmSrvcPvsnRqst.setValue("CLR_WRD_TELNO", voReturnVal.getValue("WRD_TELNO")); //전화번호
            dmSrvcPvsnRqst.setValue("CLR_MBL_TELNO_ENCPT", voReturnVal.getValue("MBL_TELNO")); //휴대전화번호
            // 2022-12-18 담당자 선택 시 기관명 자동 셋팅. 강화영 매니저 요청
            if(!ValueUtil.isNull(voReturnVal.getValue("INST_NO")) && !ValueUtil.isNull(voReturnVal.getValue("INST_NM"))){
                dmSrvcPvsnRqst.setValue("RCPT_INST_NO", voReturnVal.getValue("INST_NO")); //접수기관번호       
                dmSrvcPvsnRqst.setValue("RCPT_INST_NM", voReturnVal.getValue("INST_NM")); //접수기관명
            }
            
        }
        util.Control.redraw(app, "grp9");
    }, initValue);
}

/*
 * "저장" 버튼(btnSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick(e){
    var btnSelect = e.control;
    
    var dmSrvcPvsnRqst = app.lookup("dmSrvcPvsnRqst");
    
    
    var chk = validationCheck();
    
    if (!chk) {
        return;
    }
    
    if (! util.validate(app, "ipb24")) return false;
    
    /*   // 접수 승인이 아닌 경우 수정이 가능 해야 함. 의뢰 신청 중인 건도 수정 가능
    if ("Y" == dmSrvcPvsnRqst.getValue("RQST_APLY_YN")) {
        util.Msg.alert(app, "의뢰 신청이 완료된 건입니다.");
        return;
    }
    */
    if (null == dmSrvcPvsnRqst.getValue("RCPT_SE_CD") || "" == dmSrvcPvsnRqst.getValue("RCPT_SE_CD") ||"12" == dmSrvcPvsnRqst.getValue("RCPT_SE_CD")) {
        var vcfld = app.lookup("cmnsinglefileupload");
//        vcfld.callAppMethod("send", doSave);
        vcfld.send(doSave);
    } else { // 접수 승인이 아닌 경우 수정이 가능 해야 함. 의뢰 신청 중인 건도 수정 가능
        var vcfld = app.lookup("cmnsinglefileupload");
        vcfld.send(doSave);
        //alert("의뢰 진행중인건은 수정이 불가능합니다.");
    }
}

function doSave() {
    var vcfld = app.lookup("cmnsinglefileupload");
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if(pbSuccess){
            util.Msg.alert(app, "저장되었습니다.", null, function(){}, "연계대상자 의뢰");
            sRqstAplYn = "N";
            app.lookup("dmBaseParam").setValue("SRVC_PVSN_RQST_NO", app.lookup("dmSrvcPvsnRqst").getValue("SRVC_PVSN_RQST_NO"));
            fn_setDtlCrud("READ");
        }else{
            util.Msg.alert(app, "저장이 되지 않았습니다.", null, function(){}, "연계대상자 의뢰");
        }
        // callBackData(app.lookup("dmSrvcPvsnRqst").getValue("SRVC_PVSN_RQST_NO"));
    });
}
function validationCheck() {
    var dmSrvcPvsnRqst = app.lookup("dmSrvcPvsnRqst");
    var chk = true;
    // alert(dmSrvcPvsnRqst.getValue("RQST_TRPR_INFO_NO"));
    if ("" == dmSrvcPvsnRqst.getValue("RQST_TRPR_INFO_NO") || null == dmSrvcPvsnRqst.getValue("RQST_TRPR_INFO_NO")) {
        util.Msg.alert(app, "대상자명을 선택해 주세요.");
        chk = false;
        return chk;
    }
    
    if ("" == dmSrvcPvsnRqst.getValue("RCPT_RQST_COURS_SE_CD")|| null == dmSrvcPvsnRqst.getValue("RCPT_RQST_COURS_SE_CD")) {
        util.Msg.alert(app, "의뢰경로구분을 선택해 주세요.");
        util.Control.setFocus(app, "comSearchInput2");
        chk = false;
        return chk;
    }
    
    if ("" == dmSrvcPvsnRqst.getValue("CLINT_NO") || null == dmSrvcPvsnRqst.getValue("CLINT_NO")) {
        util.Msg.alert(app, "의뢰담당자명을 선택해 주세요.");
        chk = false;
        return chk;
    }
    
    // 의뢰 내용
    var rqstDtlCn = dmSrvcPvsnRqst.getValue("RQST_DTL_CN");
    var rqstDtlCnLen = (new TextEncoder().encode(rqstDtlCn)).length;
    if (rqstDtlCnLen > 4000) {
        var msg = "의뢰 내용의 길이가 " + rqstDtlCnLen + " byte 로서 입력 최대 길이인 4000 byte 를 초과합니다.";
        msg += "\n영문자, 숫자는 1 byte, 한글은 한 글자가 3 byte 입니다.";
        msg += "\n의뢰 내용의 길이를 조정해주시기 바랍니다.";
        
        util.Msg.alert(app, msg);
        chk = false;
        return chk;
    }
    
    if ("" == dmSrvcPvsnRqst.getValue("RCPT_INST_NO") || null == dmSrvcPvsnRqst.getValue("RCPT_INST_NO")) {
        util.Msg.alert(app, "단위업무구분 및 의뢰대상기관을 선택 해주세요");
        chk = false;
        return chk;
    }
    // 2022.12.30 대상기관 담당자 제거. 강화영 매니저님 요청 
    /*
    if ("" == dmSrvcPvsnRqst.getValue("CLR_NO") || null == dmSrvcPvsnRqst.getValue("CLR_NO")) {
        util.Msg.alert(app, "의뢰대상기관 담당자를 선택해 주세요.");
        chk = false;
        return chk;
    }
    */
    return chk;
}

function doList() {
    var dmBase = app.lookup("dmBaseParam");
    
    var dmSrvcPvsnRqst = app.lookup("dmSrvcPvsnRqst");
    var dmTrprInq = app.lookup("dmTrprInq");
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if(pbSuccess){
            var brthSxdc = dmTrprInq.getValue("BRTH_SXDC") + "(" + (dmTrprInq.getValue("SXDC_SE_CD") == "F" ? "여" : "남")+")";
            dmTrprInq.setValue("BRTH_SXDC", brthSxdc);
            
            // 파일 조회            
            app.lookup("cmnsinglefileupload").getFiles();                  
            
            sRqstAplYn = dmSrvcPvsnRqst.getValue("RQST_APLY_YN"); /* 의뢰신청여부*/
            console.log("RQST_APLY_YN = ", sRqstAplYn);            
            sRcptSeCd  = dmSrvcPvsnRqst.getValue("RCPT_SE_CD");   /* 접수구분코드*/
            
            if("Y" == dmSrvcPvsnRqst.getValue("HPE_SRVC_YN")){
                app.lookup("grp4").getLayout().setRowVisible(2, true);
            } else {
                app.lookup("grp4").getLayout().setRowVisible(2, false);
            }
            
            app.lookup("cmb4").value = sRcptSeCd;
            
            app.lookup("grdProgMainList").redraw();
            app.lookup("dsRcptList").commit();
            app.lookup("grp6").redraw();
            app.lookup("grdProgMainList2").redraw();
            app.lookup("grdProgMainList3").redraw();
            app.lookup("grdProgMainList4").redraw();
            app.lookup("grp1").redraw();
        }
        
        fn_setDtlCrud("READ");
    });   
}

/*
 * "의뢰신청" 버튼(btnDscsnUneart2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDscsnUneart2Click(e){
    var btnDscsnUneart2 = e.control;
    var dmSrvcPvsnRqst = app.lookup("dmSrvcPvsnRqst");
    
    if ("Y" == dmSrvcPvsnRqst.getValue("RQST_APLY_YN")) {
        util.Msg.alert(app, "의뢰 신청이 완료된 건입니다.");
        return;
    }
    
    
    //요청의뢰경로 구분코드
    // 02080101 경찰청연계
    // 02040101 교육부연계
    var rqstCoursSeCd = "";
    var linkType = app.lookup("dmSrvcPvsnRqst").getValue("LINK_TYPE_SE_CD");
    if(linkType == "05"){ // 경찰청연계
        rqstCoursSeCd = "02080101";
    } else if(linkType == "06"){ // 교육부연계
        rqstCoursSeCd = "02040101";
    } else {
        var dsRcptRqstCoursSeCd = app.lookup("dsRcptRqstCoursSeCd");
        dsRcptRqstCoursSeCd.setFilter("ADDTNG_MNG_VALUE1 == '"+ untTaskwk +"'");
        if(dsRcptRqstCoursSeCd.getRowCount() == 1){
            rqstCoursSeCd = dsRcptRqstCoursSeCd.getValue(0, "CMMNS_CD_VALUE");    
        }
    }
    app.lookup("dmSrvcPvsnRqst").setValue("RQST_COURS_SE_CD", rqstCoursSeCd);
    
    // 의뢰신청 취소된 건이나 의뢰신청이 안된 경우, 반려인 경우 만 가능.
    if (!dmSrvcPvsnRqst.getValue("RCPT_SE_CD") || "12" == dmSrvcPvsnRqst.getValue("RCPT_SE_CD") || "30" == dmSrvcPvsnRqst.getValue("RCPT_SE_CD")) {
        util.Submit.send(app, "subExecute", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.alert(app, "의뢰신청이 완료 되었습니다.");
                //doList();
                dmSrvcPvsnRqst.setValue("RCPT_SE_CD", "11");
                dmSrvcPvsnRqst.setValue("RQST_APLY_YN", "Y");
                sRcptSeCd = "11";
                sRqstAplYn = "Y";
                fn_setDtlCrud("READ");
            }
        });
    } else {
        util.Msg.alert(app, "의뢰신청이 불가능 합니다.");
    }
}

/*
 * "의뢰신청취소" 버튼(btnDscsnUneart3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDscsnUneart3Click(e){
    var btnDscsnUneart3 = e.control;
    
    var dmSrvcPvsnRqst = app.lookup("dmSrvcPvsnRqst");
    
    if ("N" == dmSrvcPvsnRqst.getValue("RQST_APLY_YN")) {
        util.Msg.alert(app, "의뢰 신청이 선행 되어야 합니다.");
        return;
    }
    if ("11" == dmSrvcPvsnRqst.getValue("RCPT_SE_CD")) {
        util.Submit.send(app, "subExecute", function(pbSuccess) {
            sRqstAplYn = "N";
            sRcptSeCd = "12";
            dmSrvcPvsnRqst.setValue("RCPT_SE_CD", "12");
            dmSrvcPvsnRqst.setValue("RQST_APLY_YN", "N");
            util.Msg.alert(app, "의뢰신청취소 처리 되었습니다.");
            //doList();
            fn_setDtlCrud("READ");
        });
    } else {
        util.Msg.alert(app, "의뢰신청취소가 불가능 합니다.");
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb7SelectionChange(e){
    var cmb7 = e.control;
        
    app.lookup('dmSrvcPvsnRqst').setValue('RCPT_INST_NM', '');
    app.lookup('dmSrvcPvsnRqst').setValue('RCPT_INST_NO', '');
    app.lookup('grp10').redraw();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    // e-num 쪽에서 받을 데이터
    if(typeof rtnVal == "function") {
        rtnVal(app.lookup('dmSrvcPvsnRqst').getValue("SRVC_PVSN_RQST_NO"));
    }
     /** @type cpr.controls.MDIFolder */
    var mdiCn = app.getRootAppInstance().lookup("mdiCn");
    var appId = app.id;
    if (appId.indexOf("$") > -1) {
        appId = appId.substring(0, appId.lastIndexOf("$"));
    }
    var vcFindItem = mdiCn.findItemWithAppID(appId);
    mdiCn.close(vcFindItem);
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    
    fn_setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    doList();
    fn_setDtlCrud("READ");    
    
}

/*
 * "삭제" 버튼(btnDel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDelClick(e){
    var btnDel = e.control;
    util.Msg.confirm(app, "삭제 하시겠습니까?", null, function(){
        util.Submit.send(app, "subDel", function(pbSuccess) {
            onBtnCloseClick();
        });
    });
}
