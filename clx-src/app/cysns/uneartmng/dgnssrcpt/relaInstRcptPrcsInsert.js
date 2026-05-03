/************************************************
 * @파일명 : linkOutsdRcptPrcsInsert.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 5. 17. 오후 4:49:27
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.6.28, Kim MyeongHee] 디자인 수정
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
                setCrud(); //저장후 처음모드로
                setRcpt();
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            var dsList = app.lookup("dsList");
            if (dsList.getValue(0, "INTRVN_STTS_SE_CD") == "03") {
                app.lookup("cmbUnitvnCs").visible = true;
            } else {
                app.lookup("cmbUnitvnCs").visible = false;
            }
            
            if (dsList.getValue(0, "UNITVN_CS_SE_CD") == "99") {
                app.lookup("ipbUnitvnCsEtc").visible = true;
            } else {
                app.lookup("ipbUnitvnCsEtc").visible = false;
            }    

            var dsRcptHstrList = app.lookup("dsRcptHstrList");
            var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
    
            dmSrvcPvsnRcpt.setValue("SRVC_PVSN_RQST_NO", dsRcptHstrList.getValue(0, "SRVC_PVSN_RQST_NO"));
            dmSrvcPvsnRcpt.setValue("RCPT_SN", dsRcptHstrList.getValue(0, "RCPT_SN"));
            dmSrvcPvsnRcpt.setValue("RESRCE_NO", dsRcptHstrList.getValue(0, "RESRCE_NO"));
            dmSrvcPvsnRcpt.setValue("PVSN_RESRCE_NM", dsRcptHstrList.getValue(0, "PVSN_RESRCE_NM"));
            dmSrvcPvsnRcpt.setValue("LINK_TYPE_SE_CD", dsRcptHstrList.getValue(0, "LINK_TYPE_SE_CD"));
            dmSrvcPvsnRcpt.setValue("RCPT_UNT_TASKWK_SE_CD", dsRcptHstrList.getValue(0, "RCPT_UNT_TASKWK_SE_CD"));
            dmSrvcPvsnRcpt.setValue("CLR_NO", dsRcptHstrList.getValue(0, "CLR_NO"));
            dmSrvcPvsnRcpt.setValue("CLR_NM", dsRcptHstrList.getValue(0, "CLR_NM"));
            dmSrvcPvsnRcpt.setValue("RCPT_TRPR_INFO_NO", dsRcptHstrList.getValue(0, "RCPT_TRPR_INFO_NO"));
            dmSrvcPvsnRcpt.setValue("RCPT_INST_NO", dsRcptHstrList.getValue(0, "RCPT_INST_NO"));
            dmSrvcPvsnRcpt.setValue("RCPT_INST_NM", dsRcptHstrList.getValue(0, "RCPT_INST_NM"));
            dmSrvcPvsnRcpt.setValue("RCPT_YMD", dsRcptHstrList.getValue(0, "RCPT_YMD"));
            dmSrvcPvsnRcpt.setValue("RCPT_SE_CD", dsRcptHstrList.getValue(0, "RCPT_SE_CD"));
            //dmSrvcPvsnRcpt.setValue("RCPT_DTL_CN", dsList.getValue(0, "RCPT_DTL_CN"));
            dmSrvcPvsnRcpt.setValue("RJCT_CS_SE_CD", dsRcptHstrList.getValue(0, "RJCT_CS_SE_CD"));
            dmSrvcPvsnRcpt.setValue("RJCT_CS_ETC_CN", dsRcptHstrList.getValue(0, "RJCT_CS_ETC_CN"));
            
            dmSrvcPvsnRcpt.setValue("RRQST_YN", dsRcptHstrList.getValue(0, "RRQST_YN"));
            
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_UNT_TASKWK_SE_CD", dsRcptHstrList.getValue(0, "RRQST_RCPT_UNT_TASKWK_SE_CD"));
            dmSrvcPvsnRcpt.setValue("RRQST_CLR_NO", dsRcptHstrList.getValue(0, "RRQST_CLR_NO"));
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_INST_NO", dsRcptHstrList.getValue(0, "RRQST_RCPT_INST_NO"));
            dmSrvcPvsnRcpt.setValue("RRQST_YMD", dsRcptHstrList.getValue(0, "RRQST_YMD"));
            dmSrvcPvsnRcpt.setValue("APRV_USE_BGNG_YMD", dsRcptHstrList.getValue(0, "APRV_USE_BGNG_YMD"));
            dmSrvcPvsnRcpt.setValue("APRV_USE_BGNG_HR", dsRcptHstrList.getValue(0, "APRV_USE_BGNG_HR"));
            dmSrvcPvsnRcpt.setValue("APRV_USE_END_YMD", dsRcptHstrList.getValue(0, "APRV_USE_END_YMD"));
            dmSrvcPvsnRcpt.setValue("APRV_USE_END_HR", dsRcptHstrList.getValue(0, "APRV_USE_END_HR"));
            dmSrvcPvsnRcpt.setValue("HPE_SRVC_YN", dsRcptHstrList.getValue(0, "HPE_SRVC_YN"));
            dmSrvcPvsnRcpt.setValue("ATFINO", dsRcptHstrList.getValue(0, "ATFINO"));
            dmSrvcPvsnRcpt.setValue("FRST_YN", dsRcptHstrList.getValue(0, "FRST_YN"));

            util.Control.redraw(app, "grpData");
            
        }
    });
}

/**
 * 데이터 저장
 * @param psStatus - 임시저장 = "Y"
 */
function doSave(psStatus){
    
    // 그리드 내 컬럼 유효성 체크, 저장이면 
    if (psStatus != "Y") { //저장이면 
        // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
        if (!util.FreeForm.isModified(app, "grpActnInfo", "MSG")) return false;
        if (!util.validate(app, "grpActnInfo")) return false;
        
        var cmbIntrvnStts = app.lookup("cmbIntrvnStts").value;
        var cmbUnitvnCs = app.lookup("cmbUnitvnCs").value;
        var ipbUnitvnCsEtc = app.lookup("ipbUnitvnCsEtc").value;
        
        if(cmbIntrvnStts == "03" && ValueUtil.isNull(cmbUnitvnCs)){
            util.Msg.alert(app, "미개입사유가 필수입니다.");
            return false;
        }

        if(cmbUnitvnCs == "99" && ValueUtil.isNull(ipbUnitvnCsEtc)){
            util.Msg.alert(app, "기타 사유가 필수입니다.");
            return false;
        }
        
        //서비스접수   
        var dsList = app.lookup("dsList");        
        var dmListParam = app.lookup("dmListParam");
                
        dsList.setValue(0, "SRVC_PVSN_RQST_NO", dmListParam.getValue("SRVC_PVSN_RQST_NO"));
        dsList.setValue(0, "RCPT_SN", dmListParam.getValue("RCPT_SN"));
    }
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

/**
 * 타기관이송
 * @param 
 */
function doInstTrans(){
    
    // 타기관이송 서브미션 호출
    util.Submit.send(app, "subInstTrans", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}


/**
 * 팝업 조건에 따라 CRUD 적용
 * @param String psType
 */
function setCrud(psType){
        
    if (psType == "UPDATE") {
        util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlClose"]);  //수정, 닫기
        util.Control.setVisible(app, true, ["btnDtlSave", "btnDtlCancel"]);  //저장, 취소
        util.Control.setReadOnly(app, false, "grpData");
        
    } else { 
        util.Control.setVisible(app, true, ["btnDtlRevise", "btnDtlClose"]);  //수정, 닫기
        util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlCancel"]);  //저장, 취소
        util.Control.setReadOnly(app, true, "grpData");
    }
    
}

/**
 * 팝업 조건에 따라 버튼 적용
 * @param String psType
 */
function setRcpt(){
    
    var rcptSeCd = util.DataMap.getValue(app, "dmListParam", "RCPT_SE_CD");

    if (rcptSeCd == "11" || rcptSeCd == "22") { //승인, 승인취소
        util.Control.setVisible(app, true, ["btnAprv", "btnTransfer"]);  //승인, 타기관이송
        util.Control.setVisible(app, false, ["btnAprvCancel"]);  //승인취소
        util.Control.setVisible(app, true, ["btnDtlRevise"]);  //수정
    } else if (rcptSeCd == "21") { //승인 
        util.Control.setVisible(app, false, ["btnAprv", "btnTransfer"]);  //승인, 타기관이송
        util.Control.setVisible(app, true, ["btnAprvCancel"]);  //승인취소
        util.Control.setVisible(app, false, ["btnDtlRevise"]);  //수정
    } else { //반려
//        util.Control.setVisible(app, false, ["btnAprv", "btnAprvCancel", "btnRjct"]);  //승인, 승인취소, 반려
//        util.Control.setVisible(app, false, ["btnDtlRevise"]);  //수정
    }

    
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getAppProperty("data");
    if (voInitValue == null) {
       voInitValue = app.getHost().initValue;
    }
    
    app.lookup("dsList").clearData();
    setCrud();

    util.Submit.send(app, 'subOnLoad', function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");

//            util.DataMap.setValue(app, "dmListParam", "TRPR_INFO_NO", voInitValue["RQST_TRPR_INFO_NO"]);
            util.DataMap.setValue(app, "dmListParam", "TRPR_INFO_NO", voInitValue["RCPT_TRPR_INFO_NO"]);
            util.DataMap.setValue(app, "dmListParam", "SRVC_PVSN_RQST_NO", voInitValue["SRVC_PVSN_RQST_NO"]);
            util.DataMap.setValue(app, "dmListParam", "RCPT_SN", "1");
            util.DataMap.setValue(app, "dmListParam", "RCPT_SE_CD", voInitValue["RCPT_SE_CD"]);
            setRcpt();
            doList();
            
            util.Control.redraw(app, "grpData");

        }
    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbIntrvnSttsSelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbIntrvnStts = e.control;
    
    if (cmbIntrvnStts.value == "03") {
        util.Control.setVisible(app, true, ["cmbUnitvnCs"]);  //미개입사유 
    } else {
        util.Control.setVisible(app, false, ["cmbUnitvnCs"]);  //미개입사유
        util.DataSet.setValue(app, "dsList", 0, "UNITVN_CS_SE_CD", "");
    } 
}

/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlSave = e.control;
    var dsList = app.lookup("dsList");
    
    //센터배정오류 처리
    if (dsList.getValue(0, "INTRVN_STTS_SE_CD") == "02" && 
        dsList.getValue(0, "UNITVN_CS_SE_CD") == "05") {
            dsList.setValue(0, "RCPT_SE_CD", "41");   //센터배정오류
            var dmListParam = app.lookup("dmListParam");
            dmListParam.setValue("RCPT_SE_CD", "41");
    } else {
        dsList.setValue(0, "RCPT_SE_CD", "00"); //저장
    }
    
    doSave();
}

/*
 * "수정" 버튼(btnDtlRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlReviseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlRevise = e.control;

    setCrud("UPDATE");
    
}

/*
 * "취소" 버튼(btnDtlCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCancelClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    
    var btnDtlCancel = e.control;

    setCrud("CANCEL");
    
}


/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlClose = e.control;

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
 * "접수승인" 버튼(btnAprv)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAprvClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnAprv = e.control;

    var btnDtlRevise = app.lookup("btnDtlRevise");
    var dsList = app.lookup("dsList");

    if (dsList.getValue(0,"INTRVN_STTS_SE_CD") != "01" || btnDtlRevise.visible != true) {  //저장 된 개입
        util.Msg.alert(app, "개입여부가 개입일 때 접수승인이 가능합니다.");
        return false;
     }   

    dsList.setValue(0, "RCPT_SE_CD", "21"); //승인
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("RCPT_SE_CD", "21");
    
    doSave();
    
}


/*
 * "접수승인취소" 버튼(btnAprvCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAprvCancelClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnAprvCancel = e.control;

    var dsList = app.lookup("dsList");
    if (dsList.getValue(0, "CASE_MNG_SE_CD") == "04") {  //사례대상자선정 일때 취소 불가
        util.Msg.alert(app, "사례대상자선정여부가  사례대상자선정 일 때  \n접수승인취소를 할 수 없습니다.");
        return false;
    }

    var dsList = app.lookup("dsList");
    dsList.setValue(0, "RCPT_SE_CD", "22"); //승인취소
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("RCPT_SE_CD", "22");
    
    doSave();
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbUnitvnCsSelectionChange(e){
    var cmbUnitvnCs = e.control;

    if (cmbUnitvnCs.value == "99") {
        util.Control.setVisible(app, true, ["ipbUnitvnCsEtc"]);  //미개입사유 
    } else {
        util.Control.setVisible(app, false, ["ipbUnitvnCsEtc"]);  //미개입사유
        app.lookup("ipbUnitvnCsEtc").value ="";
        //util.DataSet.setValue(app, "dsList", 0, "UNITVN_CS_SE_CD", "");
    } 
    
}

/*
 * "타기관이송" 버튼(btnTransfer)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnTransferClick(e){
    var btnTransfer = e.control;

    var btnDtlRevise = app.lookup("btnDtlRevise");
    var dsList = app.lookup("dsList");
    if (dsList.getValue(0, "INTRVN_STTS_SE_CD") != "04" || btnDtlRevise.visible != true) {  //사례대상자선정 일때 취소 불가
        util.Msg.alert(app, "개입여부가 타기관이송 일 때 타기관 이송을 할 수 있습니다.");
        return false;
    }

    var appid = "app/itgcm/linkmng/outsd/linkTrprOthnstTrnsfPop";
    var headerTitle = "타기관 이송";
    var width = 1000;
    var height = 200;
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if (!ValueUtil.isNull(voReturnVal)) {
            var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_INST_NO", voReturnVal.getValue("RRQST_RCPT_INST_NO"));
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_INST_NM", voReturnVal.getValue("RRQST_RCPT_INST_NM"));
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_UNT_TASKWK_SE_CD", voReturnVal.getValue("RRQST_RCPT_UNT_TASKWK_SE_CD"));
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_UNT_TASKWK_SE_NM", voReturnVal.getValue("RRQST_RCPT_UNT_TASKWK_SE_NM"));
            dmSrvcPvsnRcpt.setValue("RRQST_CLR_NM", voReturnVal.getValue("RRQST_CLR_NM"));
            dmSrvcPvsnRcpt.setValue("RRQST_CLR_NO", voReturnVal.getValue("RRQST_CLR_NO"));
            dmSrvcPvsnRcpt.setValue("RRQST_CLR_MBL_NO", voReturnVal.getValue("RRQST_CLR_MBL_NO"));
            dmSrvcPvsnRcpt.setValue("RRQST_YN", "Y");
//            rRqstYn = "Y"; // 타기관이송여부
            //doExecute();
//            fn_setDtlCrud("READ");
            doInstTrans();
        }
        util.Control.redraw(app, "grpData");
    });
    
}

/*
 * "대상자정보" 버튼(btnTrprInfo)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnTrprInfoClick(e){
    var btnTrprInfo = e.control;

    var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
    var detailUrl    = "app/itgcm/bizcmmns/popup/trprInqInsertPop";
    var detailTtile  = "대상자 등록"
    var type         = "CREATE";  // 화면속성 설정
    var rcptTrprInfoNo = app.lookup("dmSrvcPvsnRcpt").getValue("RCPT_TRPR_INFO_NO"); // 의뢰대상자번호
    if(!ValueUtil.isNull(rcptTrprInfoNo)){
        type = "READ_ONLY";
    }
    var voInitValue = {"type" : type
                      ,"TRPR_INFO_NO" : rcptTrprInfoNo
                      };
                    
    util.Dialog.open(app, detailUrl, detailTtile, 1200, 800, function(e){
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if (! ValueUtil.isNull(voReturnVal)){
            
            app.lookup("grpData").redraw();
        }
    }, voInitValue);
    
}
