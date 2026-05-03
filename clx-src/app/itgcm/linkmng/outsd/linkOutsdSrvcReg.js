/************************************************
 * @파일명 : linkRcptReg.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 7. 6. 오전 9:57:20
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var msCrudType = "READ";
var menuValue;
var rRqstYn; // 타기관이송여부
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");
var esbSeq = ""; // 교육부 연계 SEQ(CAD100)   
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    var dmSrvcPvsnRqst = app.lookup("dmSrvcPvsnRqst");
    var dmTrprInq = app.lookup("dmTrprInq");
    
	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
	    onGrd1Click();
	    var dsList = app.lookup("dsList");
	    var grdList = app.lookup("grd1");
        var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
        var vnRowData = grdList.getSelectedRow().getRowData();
        var grp10 = app.lookup("grp10");
        /*
        if(vnRowData["RRQST_YN"] == "Y"){
            app.lookup("ipb2").value = "예";
        } else if(vnRowData["RRQST_YN"] == "N"){
            app.lookup("ipb2").value = "아니오";
        } else {
            app.lookup("ipb2").value = "";
        }
        */
        if(rRqstYn == "Y"){
            if(dsList.getValue(0, "RCPT_UNT_TASKWK_SE_CD") == untTaskwk){ // 타기관 이송으로 넘어옴
                rRqstYn == "N";
            } else { // 타기관 이송으로 보냄
                
            }
        }
        dmSrvcPvsnRcpt.setValue("SRVC_PVSN_RQST_NO", dsList.getValue(0, "SRVC_PVSN_RQST_NO"));
        dmSrvcPvsnRcpt.setValue("RCPT_SN", dsList.getValue(0, "RCPT_SN"));
        dmSrvcPvsnRcpt.setValue("RESRCE_NO", dsList.getValue(0, "RESRCE_NO"));
        dmSrvcPvsnRcpt.setValue("PVSN_RESRCE_NM", dsList.getValue(0, "PVSN_RESRCE_NM"));
        dmSrvcPvsnRcpt.setValue("LINK_TYPE_SE_CD", dsList.getValue(0, "LINK_TYPE_SE_CD"));
        dmSrvcPvsnRcpt.setValue("RCPT_UNT_TASKWK_SE_CD", dsList.getValue(0, "RCPT_UNT_TASKWK_SE_CD"));
        dmSrvcPvsnRcpt.setValue("CLR_NO", dsList.getValue(0, "CLR_NO"));
        dmSrvcPvsnRcpt.setValue("CLR_NM", dsList.getValue(0, "CLR_NM"));
        dmSrvcPvsnRcpt.setValue("RCPT_TRPR_INFO_NO", dsList.getValue(0, "RCPT_TRPR_INFO_NO"));
        dmSrvcPvsnRcpt.setValue("RCPT_INST_NO", dsList.getValue(0, "RCPT_INST_NO"));
        dmSrvcPvsnRcpt.setValue("RCPT_INST_NM", dsList.getValue(0, "RCPT_INST_NM"));
        dmSrvcPvsnRcpt.setValue("RCPT_YMD", dsList.getValue(0, "RCPT_YMD"));
        dmSrvcPvsnRcpt.setValue("RCPT_SE_CD", dsList.getValue(0, "RCPT_SE_CD"));
        //dmSrvcPvsnRcpt.setValue("RCPT_DTL_CN", dsList.getValue(0, "RCPT_DTL_CN"));
        dmSrvcPvsnRcpt.setValue("RJCT_CS_SE_CD", dsList.getValue(0, "RJCT_CS_SE_CD"));
        dmSrvcPvsnRcpt.setValue("RJCT_CS_ETC_CN", dsList.getValue(0, "RJCT_CS_ETC_CN"));
        
        dmSrvcPvsnRcpt.setValue("RRQST_YN", dsList.getValue(0, "RRQST_YN"));
        
        dmSrvcPvsnRcpt.setValue("RRQST_RCPT_UNT_TASKWK_SE_CD", dsList.getValue(0, "RRQST_RCPT_UNT_TASKWK_SE_CD"));
        dmSrvcPvsnRcpt.setValue("RRQST_CLR_NO", dsList.getValue(0, "RRQST_CLR_NO"));
        dmSrvcPvsnRcpt.setValue("RRQST_RCPT_INST_NO", dsList.getValue(0, "RRQST_RCPT_INST_NO"));
        dmSrvcPvsnRcpt.setValue("RRQST_YMD", dsList.getValue(0, "RRQST_YMD"));
        dmSrvcPvsnRcpt.setValue("APRV_USE_BGNG_YMD", dsList.getValue(0, "APRV_USE_BGNG_YMD"));
        dmSrvcPvsnRcpt.setValue("APRV_USE_BGNG_HR", dsList.getValue(0, "APRV_USE_BGNG_HR"));
        dmSrvcPvsnRcpt.setValue("APRV_USE_END_YMD", dsList.getValue(0, "APRV_USE_END_YMD"));
        dmSrvcPvsnRcpt.setValue("APRV_USE_END_HR", dsList.getValue(0, "APRV_USE_END_HR"));
        dmSrvcPvsnRcpt.setValue("HPE_SRVC_YN", dsList.getValue(0, "HPE_SRVC_YN"));
        dmSrvcPvsnRcpt.setValue("ATFINO", dsList.getValue(0, "ATFINO"));
        dmSrvcPvsnRcpt.setValue("FRST_YN", dsList.getValue(0, "FRST_YN"));
        
        var cmnsinglefileupload3 = app.lookup("cmnsinglefileupload3");
        
        if("" != vnRowData["ATFINO"] || undefined != dsList.getValue(0, "ATFINO")) {
            cmnsinglefileupload3.setAppProperty("atfino", dsList.getValue(0, "ATFINO"));
            cmnsinglefileupload3.setAppProperty("atcmflClNm", "0");
            cmnsinglefileupload3.callAppMethod("getFiles");
        } else {
            cmnsinglefileupload3.setAppProperty("atfino", "");
            cmnsinglefileupload3.setAppProperty("atcmflClNm", "0");
            cmnsinglefileupload3.callAppMethod("getFiles");
        }
	    fn_setDtlCrud("READ");
        app.lookup("grpData").redraw();
	});
}

/**
 * 데이터 저장
 */
function doSave(){
	
	var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
    var dsList = app.lookup("dsList");
    
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            // doList();
            //dsList.commit();
            util.Msg.notify(app, "INF-M005");
        }
    });

}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    if (psType == "READ") {
        
        msCrudType = "READ";

        // 의뢰신청여부 RQST_APLY_YN
        /* 2022-11-21 YOO.CHI.HOON 의뢰신청여부 'Y' OR 'N'*/
        var sRqstAplyYn = app.lookup("dmSrvcPvsnRqst").getValue("RQST_APLY_YN");
        // 접수상태구분코드
        var sRcptSeCd   = app.lookup("dmSrvcPvsnRqst").getValue("RCPT_SE_CD");
        
        if(rRqstYn == "Y"){ // 타기관이송
            util.Control.setVisible(app, false, ["btn1", "btn2", "btn3", "btn4"]);
            util.Control.setReadOnly(app, true, "cmnAutoHeightTextarea3");
        } else {
            if ("Y" == sRqstAplyYn){
                /* 의뢰신청 : 11, 의뢰신청취소 : 12, 접수승인 : 21, 접수승인취소 : 22, 반려 : 30*/
                switch(sRcptSeCd){
                    case "11" :
                        util.Control.setVisible(app, true, ["btn1", "btn3", "btn4"]);
                        util.Control.setVisible(app, false, ["btn2"]);
                        util.Control.setReadOnly(app, false, "cmnAutoHeightTextarea3");
                        break;
                    case "12" :
                        util.Control.setReadOnly(app, true, "cmnAutoHeightTextarea3");
                        break;              
                    case "21" :
                        util.Control.setVisible(app, true, ["btn2"]);
                        util.Control.setVisible(app, false, ["btn1", "btn3", "btn4"]);
                        util.Control.setReadOnly(app, true, "cmnAutoHeightTextarea3");
                        break;
                    case "22" :
                        util.Control.setVisible(app, true, ["btn1", "btn3", "btn4"]);
                        util.Control.setVisible(app, false, ["btn2"]);
                        util.Control.setReadOnly(app, false, "cmnAutoHeightTextarea3");
                        break;
                    case "30" :
                        util.Control.setVisible(app, false, ["btn1", "btn2", "btn3", "btn4"]);
                        util.Control.setReadOnly(app, true, "cmnAutoHeightTextarea3");
                        break;
                } 
                //util.Control.setVisible(app, true , ["btnUpdate"]);
                //util.Control.setVisible(app, false , ["btnSave", "btnRestore"]);
            
            } else if("N" == sRqstAplyYn){
                //util.Control.setVisible(app, false , ["btnSave", "btnUpdate", "btnRestore"]);
                util.Control.setReadOnly(app, true, "cmnAutoHeightTextarea3");
                
            }
            // 의뢰단위업무 구분코드와 접수단위업무 구분코드가 같은경우 타기관이송 불가
            if(app.lookup("dmSrvcPvsnRqst").getValue("RQST_UNT_TASKWK_SE_CD") == app.lookup("dmSrvcPvsnRqst").getValue("RCPT_UNT_TASKWK_SE_CD")){
                //util.Control.setVisible(app, false , ["btn4"]);
            }
            /*
            if(!!menuValue && menuValue.indexOf('경찰')>=0){
                util.Control.setVisible(app, false, ["btnSave"]);
            }
            */
        }
           
    } else {
        /*
        msCrudType = "UPDATE";
        
        util.Control.setReadOnly(app, false, ["grpData", "cmnAutoHeightTextarea3"]);
        util.Control.setReadOnly(app, true, ["mse_RRNO", "txa1"]);    
        util.Control.setVisible(app, true , ["btnSave", "btnRestore"]); // 저장, 취소
        util.Control.setVisible(app, false , ["btnUpdate"]);            
        app.lookup("cmnAutoHeightTextarea3").focus();
        */ 
    }
    app.lookup("grpFltBtns").redraw();
    util.Control.redraw(app, "grpData");
}
//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	var initValue = app.getAppProperty("data");
	if (initValue == null) {
	   initValue = app.getHost().initValue;
	}
	menuValue = app.getAppProperty("menuValue")||'';
	
	var dmSrvcPvsnRqst = app.lookup("dmSrvcPvsnRqst");
	
	var cmnsinglefileupload = app.lookup("cmnsinglefileupload");
	
	if (null != initValue) {
        dmSrvcPvsnRqst.setValue("SRVC_PVSN_RQST_NO", initValue["SRVC_PVSN_RQST_NO"]);
        dmSrvcPvsnRqst.setValue("CLINT_NO", initValue["CLINT_NO"]);
        dmSrvcPvsnRqst.setValue("CLINT_NM", initValue["CLINT_NM"]);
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
        dmSrvcPvsnRqst.setValue("RQST_INST_NO", initValue["RQST_INST_NO"]);
        //dmSrvcPvsnRqst.setValue("RQST_TRPR_INFO_NM", initValue["RQST_TRPR_INFO_NM"]);
        dmSrvcPvsnRqst.setValue("RQST_TRPR_INFO_NO", initValue["RQST_TRPR_INFO_NO"]);
        dmSrvcPvsnRqst.setValue("RQST_UNT_TASKWK_SE_CD", initValue["RQST_UNT_TASKWK_SE_CD"]);
        dmSrvcPvsnRqst.setValue("RQST_YMD", initValue["RQST_YMD"]);
        dmSrvcPvsnRqst.setValue("TRMN_PRCS_YN", initValue["TRMN_PRCS_YN"]);
        if(initValue["RCPT_SE_CD"] == "40"){
            rRqstYn = "Y";
        } else {
            rRqstYn = "N";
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
        
        // 최초 로드될 경우 서비스의뢰여부 관련 입력 내용 숨김 처리.
        if ("Y" == app.lookup("cmb3").value) {
            app.lookup("grp4").getLayout().setRowVisible(1, true);
        } else {
            app.lookup("grp4").getLayout().setRowVisible(1, false);
        }
        
        if(menuValue == "06"){ // 교육청 연계
            app.lookup("comFormTitle3").addBtnVisible = true;
            app.lookup("btn3").value = "접수미처리";
            
            esbSeq = initValue["ESB_SEQ"];
            
            app.lookup("grpFltBtn").redraw();
        }
        
        app.lookup("grpData").redraw();
	}
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
		  	doList();
		}
	});

}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdId", "CRM")) {
		return false;
	}
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb2SelectionChange(e){
    var rdb2 = e.control;
    
    var vcGrpDefFormLot = app.lookup("grp11").getLayout();
    var vsSetVal = rdb2.value;
    
}

/*
 * 그리드에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onGrd1Click(e){
    /*
    var grdList = app.lookup("grd1");
    var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
    var vnRowData = grdList.getSelectedRow().getRowData();
    var grp10 = app.lookup("grp10");
    if(vnRowData["RRQST_YN"] == "Y"){
        app.lookup("ipb2").value = "예";
    } else if(vnRowData["RRQST_YN"] == "N"){
        app.lookup("ipb2").value = "아니오";
    } else {
        app.lookup("ipb2").value = "";
    }
    dmSrvcPvsnRcpt.setValue("SRVC_PVSN_RQST_NO", vnRowData["SRVC_PVSN_RQST_NO"]);
    dmSrvcPvsnRcpt.setValue("RCPT_SN", vnRowData["RCPT_SN"]);
    dmSrvcPvsnRcpt.setValue("RESRCE_NO", vnRowData["RESRCE_NO"]);
    dmSrvcPvsnRcpt.setValue("PVSN_RESRCE_NM", vnRowData["PVSN_RESRCE_NM"]);
    dmSrvcPvsnRcpt.setValue("LINK_TYPE_SE_CD", vnRowData["LINK_TYPE_SE_CD"]);
    dmSrvcPvsnRcpt.setValue("RCPT_UNT_TASKWK_SE_CD", vnRowData["RCPT_UNT_TASKWK_SE_CD"]);
    dmSrvcPvsnRcpt.setValue("CLR_NO", vnRowData["CLR_NO"]);
    dmSrvcPvsnRcpt.setValue("CLR_NM", vnRowData["CLR_NM"]);
    dmSrvcPvsnRcpt.setValue("RCPT_TRPR_INFO_NO", vnRowData["RCPT_TRPR_INFO_NO"]);
    dmSrvcPvsnRcpt.setValue("RCPT_INST_NO", vnRowData["RCPT_INST_NO"]);
    dmSrvcPvsnRcpt.setValue("RCPT_INST_NM", vnRowData["RCPT_INST_NM"]);
    dmSrvcPvsnRcpt.setValue("RCPT_YMD", vnRowData["RCPT_YMD"]);
    dmSrvcPvsnRcpt.setValue("RCPT_SE_CD", vnRowData["RCPT_SE_CD"]);
    dmSrvcPvsnRcpt.setValue("RCPT_DTL_CN", vnRowData["RCPT_DTL_CN"]);
    dmSrvcPvsnRcpt.setValue("RJCT_CS_SE_CD", vnRowData["RJCT_CS_SE_CD"]);
    dmSrvcPvsnRcpt.setValue("RJCT_CS_ETC_CN", vnRowData["RJCT_CS_ETC_CN"]);
    
    dmSrvcPvsnRcpt.setValue("RRQST_YN", vnRowData["RRQST_YN"]);
    
    dmSrvcPvsnRcpt.setValue("RRQST_RCPT_UNT_TASKWK_SE_CD", vnRowData["RRQST_RCPT_UNT_TASKWK_SE_CD"]);
    dmSrvcPvsnRcpt.setValue("RRQST_CLR_NO", vnRowData["RRQST_CLR_NO"]);
    dmSrvcPvsnRcpt.setValue("RRQST_RCPT_INST_NO", vnRowData["RRQST_RCPT_INST_NO"]);
    dmSrvcPvsnRcpt.setValue("RRQST_YMD", vnRowData["RRQST_YMD"]);
    dmSrvcPvsnRcpt.setValue("APRV_USE_BGNG_YMD", vnRowData["APRV_USE_BGNG_YMD"]);
    dmSrvcPvsnRcpt.setValue("APRV_USE_BGNG_HR", vnRowData["APRV_USE_BGNG_HR"]);
    dmSrvcPvsnRcpt.setValue("APRV_USE_END_YMD", vnRowData["APRV_USE_END_YMD"]);
    dmSrvcPvsnRcpt.setValue("APRV_USE_END_HR", vnRowData["APRV_USE_END_HR"]);
    dmSrvcPvsnRcpt.setValue("HPE_SRVC_YN", vnRowData["HPE_SRVC_YN"]);
    dmSrvcPvsnRcpt.setValue("ATFINO", vnRowData["ATFINO"]);
    dmSrvcPvsnRcpt.setValue("FRST_YN", vnRowData["FRST_YN"]);
    
    var cmnsinglefileupload3 = app.lookup("cmnsinglefileupload3");
    
    if("" != vnRowData["ATFINO"] || undefined != vnRowData["ATFINO"]) {
        cmnsinglefileupload3.setAppProperty("atfino", vnRowData["ATFINO"]);
        cmnsinglefileupload3.setAppProperty("atcmflClNm", "0");
        cmnsinglefileupload3.callAppMethod("getFiles");
    } else {
        cmnsinglefileupload3.setAppProperty("atfino", "");
        cmnsinglefileupload3.setAppProperty("atcmflClNm", "0");
        cmnsinglefileupload3.callAppMethod("getFiles");
    }
    
    if ("Y" == vnRowData["FRST_YN"]) { // 변경이 가능한 건
        app.lookup("txa1").readOnly = false;
    } else {
        app.lookup("txa1").readOnly = true;
    }
    */
    //grp10.redraw();
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
    var vcfld = app.lookup("cmnsinglefileupload3");
    vcfld.callAppMethod("send", doSave);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput3Search(e){
    var comSearchInput3 = e.control;
    
    var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
    
    var appid       = "app/itgcms/syscmmn/popup/OrganizationView";
    var headerTitle = "의뢰 기관 조회";
    var width       = 940;
    var height      = 760;
    var voInitValue = "";  
    
    var voInitValue = "";
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            util.Control.setValue(app, "comSearchInput6", voReturnVal.getValue("INST_NM"));
             //단위시스템
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_INST_NO", voReturnVal.getValue("INST_NO")); 
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_INST_NM", voReturnVal.getValue("INST_NM")); 
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_UNT_TASKWK_SE_CD", voReturnVal.getValue("UNIT_CODE")); 
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_UNT_TASKWK_SE_NM", voReturnVal.getValue("UNIT_NM")); 
            
        }
        util.Control.redraw(app, "grp11");
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput7Search(e){
    var comSearchInput7 = e.control;
    
    var appid       = "app/itgcms/syscmmn/popup/WorkerSingle";
    var headerTitle = "의뢰 담당자 조회";
    var width       = 1200;
    var height      = 760;
    var voInitValue = "";  
    var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
    var voInitValue = "";
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_INST_NM", voReturnVal.getValue("INST_NM"));
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_INST_NO", voReturnVal.getValue("INST_NO"));
            dmSrvcPvsnRcpt.setValue("RRQST_CLR_NM", voReturnVal.getValue("FLNM"));
            dmSrvcPvsnRcpt.setValue("RRQST_CLR_NO", voReturnVal.getValue("MEMBER_NO"));
            dmSrvcPvsnRcpt.setValue("RRQST_CLR_MBL_NO", voReturnVal.getValue("MBL_TELNO"));
        }
        util.Control.redraw(app, "grp11");
    });
}

function doExecute() {
    var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
    util.Submit.send(app, "subExecute", function(pbSuccess){
        if(pbSuccess){
            util.Msg.alert(app, "접수 상태가 변경되었습니다.");
            fn_setDtlCrud("READ");            
            onGrd1Click();
            app.lookup("grpData").redraw();
        }
    });
}

/*
 * "접수승인" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
    var dmSrvcPvsnRqst = app.lookup("dmSrvcPvsnRqst");
    console.log("RCPT_SE_CD = " , dmSrvcPvsnRcpt.getValue("RCPT_SE_CD"));
    //if ("Y" == dmSrvcPvsnRcpt.getValue("FRST_YN")) {
        if ("11" == dmSrvcPvsnRcpt.getValue("RCPT_SE_CD") || "22" == dmSrvcPvsnRcpt.getValue("RCPT_SE_CD")
            || "40" == dmSrvcPvsnRcpt.getValue("RCPT_SE_CD")) {
            dmSrvcPvsnRcpt.setValue("RCPT_TYPE_CD", "21");
            dmSrvcPvsnRcpt.setValue("RCPT_SE_CD", "21");
            dmSrvcPvsnRqst.setValue("RCPT_SE_CD", "21");
            doExecute();      
        } else {
            util.Msg.alert(app, "의뢰신청, 접수승인취소, 타기관이송 상태에서만 승인이 가능합니다.");
        }
    /*
    } else {
        dmSrvcPvsnRcpt.setValue("RCPT_TYPE_CD", "");
        util.Msg.alert(app, "이전 이력의 접수상태구분은 수정 할 수 없습니다.");
        return;
    }
    */
}

/*
 * "접수취소" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;

    var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
    var dmSrvcPvsnRqst = app.lookup("dmSrvcPvsnRqst");
    //if ("Y" == dmSrvcPvsnRcpt.getValue("FRST_YN")) {
        if ("21" == dmSrvcPvsnRcpt.getValue("RCPT_SE_CD")) {
            dmSrvcPvsnRcpt.setValue("RCPT_TYPE_CD", "22");
            dmSrvcPvsnRcpt.setValue("RCPT_SE_CD", "22");
            dmSrvcPvsnRqst.setValue("RCPT_SE_CD", "22");
            doExecute();
        } else {
            util.Msg.alert(app, "접수승인 상태에서만 취소가 가능합니다.");
        }
    /*
    } else {
        dmSrvcPvsnRcpt.setValue("RCPT_TYPE_CD", "");
        util.Msg.alert(app, "이전 이력의 접수상태구분은 수정 할 수 없습니다.");
        return;
        
    }
    */
}

/*
 * "반려" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var appid = "app/itgcm/linkmng/outsd/linkTrprRqstRtnPop";
    var headerTitle = "연계접수 반려";
    var width = 700;
    var height = 200;
    var linkType = app.lookup("dmSrvcPvsnRqst").getValue("LINK_TYPE_SE_CD");
    var initValue = {"LINK_TYPE_SE_CD" : linkType}
    if(linkType == "06"){
        headerTitle = "교육청연계 접수미처리";
    }
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if (!ValueUtil.isNull(voReturnVal)) {
            var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
            dmSrvcPvsnRcpt.setValue("RJCT_CS_SE_CD", voReturnVal.getValue("RJCT_CS_SE_CD"));
            dmSrvcPvsnRcpt.setValue("RJCT_CS_ETC_CN", voReturnVal.getValue("RJCT_CS_ETC_CN"));
            dmSrvcPvsnRcpt.setValue("RCPT_TYPE_CD", "30");
            dmSrvcPvsnRcpt.setValue("RCPT_SE_CD", "30");
            app.lookup("dmSrvcPvsnRqst").setValue("RCPT_SE_CD", "30");
            doExecute();
        }
        util.Control.redraw(app, "grpData");
    }, initValue);
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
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
 * "타기관이송" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var btn4 = e.control;
    var appid = "app/itgcm/linkmng/outsd/linkTrprOthnstTrnsfPop";
    var headerTitle = "타기관 이송";
    var width = 1000;
    var height = 200;
    var linkType = app.lookup("dmSrvcPvsnRqst").getValue("LINK_TYPE_SE_CD");
    var initValue = {"LINK_TYPE_SE_CD" : linkType}
    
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
            rRqstYn = "Y"; // 타기관이송여부
            //doExecute();
            fn_setDtlCrud("READ");
            doSave();
        }
        util.Control.redraw(app, "grpData");
    }, initValue);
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
    var type         = "READ";  // 화면속성 설정
    var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
    var rcptTrprInfoNo = dmSrvcPvsnRcpt.getValue("RCPT_TRPR_INFO_NO"); // 의뢰대상자번호
    var rcptSeCd       = dmSrvcPvsnRcpt.getValue("RCPT_SE_CD"); // 접수구분코드
    if(rcptSeCd != "21"){     // RCPT_SE_CD "21" : "접수승인"  
        type = "READ_ONLY";
    }
    if(rcptSeCd == "30"){ // RCPT_SE_CD "30" : "반려"
        if(menuValue == "06"){ // 교육청 연계
            type = "READ";
        }
    }
    var dmBaseParam = app.lookup("dmBaseParam"); 
    var voInitValue   = {"type" : type
                        ,"TRPR_INFO_NO" : rcptTrprInfoNo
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
 * 사용자 정의 컨트롤에서 addBtn-Click 이벤트 발생 시 호출.
 * 옵션으로 추가한 버튼의 클릭 이벤트
 */
function onComFormTitle3AddBtnClick(e){
    var comFormTitle3 = e.control;
    if(ValueUtil.isNull(esbSeq)){
        util.Msg.alert(app, "상세정보가 없습니다.");
    } else {
        var appid = "app/drmgs/link/drmgsEduLinkDetPop";
        var headerTitle = "교육청 연계 상세정보";
        var width   = 1400;
        var height  = 600;
        var initValue = {"ESB_SEQ" : esbSeq}
        
        util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
            
        }, initValue);
    }
}
