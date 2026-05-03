/************************************************
 * @파일명 : 스크롤 프레임.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 2:39:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - [2022. 06. 28.] Cha.Yoon.Hee 디자인 수정
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();


var untTaskwk    = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무
var userNm         = util.Auth.getUserInfo(app, "USER_NM");  // 사용자명
var enfsnNo       = util.Auth.getUserInfo(app, "ENFSN_NO");                 // 종사자 번호
var instNo = util.Auth.getUserInfo(app, "INST_NO"); // 기관 번호
var instNm = util.Auth.getUserInfo(app, "INST_NM"); // 기관 명

/* 버튼권한 제어*/
var inqUseYn = "";     //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
var dtlUseYn = "";     //상세조회버튼사용여부
var regUseYn = "";    //등록버튼사용여부
var mdfUseYn = "";    //수정버튼사용여부
var delUseYn = "";    //삭제버튼사용여부
var mngUseYn = "";    //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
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
            //첨부 파일 조회
            
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
                setCrud("READ");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }

            var uneartRegYmd = util.DataSet.getValue(app, "dsList", 0, "UNEART_REG_YMD");
            
            if (uneartRegYmd != null && uneartRegYmd != "") {
                util.Control.setVisible(app, false, ["btnUneartReg"]); //발굴등록 disable
            }
            
            // 연계처리내역 selection-change                   
            util.Control.dispatchEvent(app, "rdbLinkPrcs", "selection-change");
            
            chgMngNoText();
            util.Control.redraw(app, "grpData");
            
        }
    });
}


/**
 * Validate check
 */
function isValid(){

    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.FreeForm.isModified(app, "grpBasicInfo", "MSG")) return false;
//    if (!util.FreeForm.isModified(app, "grpDscsnDt", "MSG")) return false;
//    if (!util.FreeForm.isModified(app, "grpProbmStts", "MSG")) return false;
//    if (!util.FreeForm.isModified(app, "grpDscsnInfo", "MSG")) return false;
//    if (!util.FreeForm.isModified(app, "grpDscsnCn", "MSG")) return false;
    
    if (!util.validate(app, "grpDscsnDt")) return false;
    if (!util.validate(app, "grpProbmStts")) return false;
    if (!util.validate(app, "grpDscsnInfo")) return false;
    
    var ipb2 = app.lookup("ipb2");
    if (ipb2.value == '') {
        util.Msg.alert(app, "상담제목을 입력해주세요.");
        return;
    }
    
    if (!util.validate(app, "grpBasicInfo")) return false;
    // if (!util.validate(app, "grpDscsnCn")) return false;

    var dsCaseYngbgs = app.lookup("dsCaseYngbgs");
    if (dsCaseYngbgs.getRowCount() == 0) {
        util.Msg.alert(app, "문제상태및원인은 필수입니다.");
        return false;
    }
        
    return true;
}


/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
    
}

/**
 * Primary key 값  구하기
 * @param 
 */
function doKey(){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subKey", function(pbSuccess){
        if(pbSuccess) {
            
            var co13MngNo = util.DataMap.getValue(app, 'dmKey', "CO13_MNG_NO");
            
            util.DataSet.setValue(app, "dsList", 0, "CO13_MNG_NO", co13MngNo);
            util.DataMap.setValue(app, "dmListParam", "CO13_MNG_NO", co13MngNo);

            // 초기 상담담당자 정보 셋팅 추가 20230605 송태수 
            util.DataSet.setValue(app, "dsList", 0, "PIC_NO", enfsnNo);
            util.DataSet.setValue(app, "dsList", 0, "PIC_NM", userNm);
            util.DataSet.setValue(app, "dsList", 0, "INST_NO", instNo);
            util.DataSet.setValue(app, "dsList", 0, "INST_NM", instNm);
            
            chgMngNoText();
            
            util.Control.redraw(app, "grpData");
        }
    });
}

function chgMngNoText() {
    
    var co13MngNo = util.DataSet.getValue(app, "dsList", 0, "CO13_MNG_NO");
    
    var val = "";
    if(co13MngNo != '') {
        val = co13MngNo.substring(0, 10) + "-" + co13MngNo.substring(10, 20);
        app.lookup("opt1").value = val;
    }
}
/**
 * 팝업 조건에 따라 CRUD 적용
 * @param String psType
 */
function setCrud(psType){

    if(psType == "CREATE"){
        app.lookup("dsList").addRowData({

        });
        
        if(regUseYn == 'Y') util.Control.setVisible(app, true, ["btnDtlSave"]); // 저장
        
        util.Control.setVisible(app, true,  ["btnTrprInfo", "btnDtlClose"]);  //대상자정보, 닫기
        util.Control.setVisible(app, false, ["btnUneartReg", "btnDtlRevise", "btnDtlDelete", "btnDtlCancel", "btnDtlList"]); //발굴등록, 수정, 삭제, 취소
        util.Control.setReadOnly(app, false, "grpData");
        
        util.Control.setVisible(app, false, ["btnTrprInsertRead"]);  /* 대상자정보 확인 버튼*/         
        
        util.DataSet.setValue(app, "dsList", 0, "CO13_MNG_NO", ""); //1388관리번호
        util.DataSet.setValue(app, "dsList", 0, "DSCSN_YMD", moment().format("YYYYMMDD"));
        util.DataSet.setValue(app, "dsList", 0, "DSCSN_BGNG_HR", moment().format("HHmm"));
        
        
    } else if(psType == "READ"){
        
        if(mdfUseYn == 'Y') util.Control.setVisible(app, true, ["btnDtlRevise"]); // 수정   
        if(delUseYn == 'Y') util.Control.setVisible(app, true, "btnDtlDelete");  //삭제              
        
        util.Control.setVisible(app, true,  ["btnDtlClose"]); //발굴등록, 닫기
        util.Control.setVisible(app, false, ["btnUneartReg", "btnTrprInfo", "btnDtlSave", "btnDtlCancel", "btnDtlList"]);
        
        util.Control.setVisible(app, true, ["btnTrprInsertRead"]);  /* 대상자정보 확인 버튼*/
        
        util.Control.setReadOnly(app, true, "grpData");
        

    } else if(psType == "UPDATE") {
        
        if(regUseYn == 'Y') util.Control.setVisible(app, true, ["btnDtlSave", "btnDtlClose"]); // 저장, 취소        
        
        util.Control.setVisible(app, false, ["btnTrprInfo", "btnUneartReg", "btnDtlRevise", "btnDtlDelete", "btnDtlCancel", "btnDtlList"]); //대상자, 발굴
        util.Control.setReadOnly(app, false, "grpData");
        
        util.Control.setVisible(app, false, ["btnTrprInsertRead"]);  /* 대상자정보 확인 버튼*/        
    }
    
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
    var voInitValue = app.getHostProperty("initValue");
    
    if(! ValueUtil.isNull(voInitValue["btnUseYn"])){
        
        inqUseYn = voInitValue["btnUseYn"]["INQ_BUTTON_USE_YN"];         //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
        dtlUseYn = voInitValue["btnUseYn"]["DTL_INQ_BUTTON_USE_YN"];     //상세조회버튼사용여부
        mngUseYn = voInitValue["btnUseYn"]["MNG_BUTTON_USE_YN"];       //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다      
        regUseYn = voInitValue["btnUseYn"]["REG_BUTTON_USE_YN"];         //등록버튼사용여부
        mdfUseYn = voInitValue["btnUseYn"]["MDFCN_BUTTON_USE_YN"];       //수정버튼사용여부
        delUseYn = voInitValue["btnUseYn"]["DEL_BUTTON_USE_YN"];         //삭제버튼사용여부    
    }
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
        
    var voInitValue = app.getHostProperty("initValue");
    var crudType = voInitValue["type"];
    var rowData = voInitValue["data"];
    var btnUseVal = voInitValue["btnUseYn"];
    
    
    if (voInitValue["type"]){
        setCrud(crudType);
    }
    
    util.Submit.send(app, 'subOnLoad', function(pbSuccess) {
        
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");

            if (crudType == "READ") {
                util.DataMap.setValue(app, "dmListParam", "CO13_MNG_NO", rowData["CO13_MNG_NO"]);
                
                doList();
            } else {
                doKey();  //key값가져오기 
            }
            
            util.Control.redraw(app, "grpData");

            app.lookup("comSearchInputTrprNm").focus();
        }
    });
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
    
    app.lookup("comSearchInputTrprNm").focus();
    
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
    
    if (!isValid()) {
        return false;
    }

    doSave();
    
}

/*
 * "삭제" 버튼(btnDtlDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlDeleteClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlDelete = e.control;

    util.Msg.confirm(app, "삭제 하시겠습니까?", null, function() {
        util.Submit.send(app, "subDelete", function(pbSuccess) {
            if (pbSuccess) {
                //util.Control.redraw(app, "grp1");
                //util.Msg.notify(app, "INF-M005");
                 
                //util.Msg.alert(app, "삭제 되었습니다.");
                app.close();
            }
        });
    }); 
    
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

    app.close();
    
}


/*
 * "대상자정보" 버튼(btnTrprInfo)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnTrprInfoClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnTrprInfo = e.control;
    
    var detailUrl    = "app/itgcm/bizcmmns/popup/trprInqInsertPop";
    var detailTtile  = "대상자 정보"
    var type         = "CREATE";  // 화면속성 설정 
    var voInitValue   = {"type" : type
                        , "CASE_TRPR_TYPE_SE_CD" : "15" /* 전화상담대상자설정*/
                        };
                                   
    util.Dialog.open(app, detailUrl, detailTtile, 1200, 1000, function(e){
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (! ValueUtil.isNull(voReturnVal)){

            var dsList = app.lookup("dsList");

            dsList.setValue(0, "TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]);//대상자번호
            
            dsList.setValue(0, "TRPR_NM", voReturnVal["TRPR_NM"]);//성명
            dsList.setValue(0, "SXDC_SE_CD", voReturnVal["SXDC_SE_CD"]);//성별
            dsList.setValue(0, "TRPR_BRTH_YMD", voReturnVal["TRPR_BRTH_YMD"]);//생년월일

            dsList.setValue(0, "TRPR_TELNO", voReturnVal["TRPR_TELNO"]);//전화번호
            dsList.setValue(0, "MBL_TELNO", voReturnVal["MBL_TELNO"]);//휴대전화
            dsList.setValue(0, "EML_ADDR", voReturnVal["EML_ADDR"]);//이메일
            
            dsList.setValue(0, "MSNGR_ID_ENCPT", voReturnVal["MSNGR_ID"]);//메신저아이디
            dsList.setValue(0, "PST_ADDR", voReturnVal["PST_ADDR"]);//우편주소
            dsList.setValue(0, "DADDR", voReturnVal["DADDR"]);//상세주소
            dsList.setValue(0, "RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_SE_CD"]);//접수의뢰경로구분코드
            
        }
        
    }, voInitValue);
    
}

/*
 * "발굴등록" 버튼(btnUneartReg)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUneartRegClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnUneartReg = e.control;
    var dsList = app.lookup("dsList");
    var trprNm = dsList.getValue(0, "TRPR_NM");//성명;

    util.Msg.confirm(app, trprNm + "  발굴등록 하시겠습니까?", null, function() {
        
        app.lookup("dsList").setRowState(0, cpr.data.tabledata.RowState.UPDATED);
        
        util.Submit.send(app, "subSaveUneart", function(pbSuccess) {
            if (pbSuccess) {
                //util.Control.redraw(app, "grp1");
                util.Msg.notify(app, "INF-M005");
                 
                //util.Msg.alert(app, "삭제 되었습니다.");
//                app.close();
            }
        });

        app.lookup("dsList").setRowState(0, cpr.data.tabledata.RowState.UNCHANGED);
    }); 
    
}

function comboValidation(poData1, poData2) {
    
    /* poData1 : 호출한 combobox ID
     * poData2 : 선택 ITEM
     */
    var bRtnFlag = true;

    if (poData1 == "cmbYngbgsSeNo" && poData2 != null) {
        bRtnFlag = yngbgsSeValidChk(cpr.utils.Util.toString(poData2));
    }

    return bRtnFlag;
    
}
exports.comboValidation = comboValidation;

function yngbgsSeValidChk(sYngbgsSeNo) {
    var returnVal = "";    

    returnVal = sYngbgsSeNo;

    if (returnVal.indexOf("01") >= 0 ) {
        if (returnVal.indexOf("05") >= 0) {
            util.Msg.alert(app, "학교밖청소년, 재학생은 동시 선택할 수 없습니다.");
            return false;
        }
    }    
    
    return true;
}

/*
 * 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;

    var appid       = "app/itgcm/bizcmmns/popup/probmSttsPop";
    var headerTitle = "문제상태/원인분류";

    var width  = 1400;
    var height = 209;

    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        var selectGridIdx = app.lookup("grdCaseYngbgs").getSelectedRowIndex();

        if (!ValueUtil.isNull(voReturnVal)) {

            util.Grid.setCellValue(app, "grdCaseYngbgs", "PROBM_STTS_LCLAS_SE_CD", voReturnVal["PROBM_STTS_LCLAS_SE_CD"], selectGridIdx, false);
            util.Grid.setCellValue(app, "grdCaseYngbgs", "PROBM_STTS_MLSFC_SE_CD", voReturnVal["PROBM_STTS_MLSFC_SE_CD"], selectGridIdx, false);
            util.Grid.setCellValue(app, "grdCaseYngbgs", "PROBM_STTS_SCLAS_SE_CD", voReturnVal["PROBM_STTS_SCLAS_SE_CD"], selectGridIdx, false);
            util.Grid.setCellValue(app, "grdCaseYngbgs", "PROBM_CAS_LCLAS_SE_CD", voReturnVal["PROBM_CAS_LCLAS_SE_CD"], selectGridIdx, false);
            util.Grid.setCellValue(app, "grdCaseYngbgs", "PROBM_CAS_SCLAS_SE_CD", voReturnVal["PROBM_CAS_SCLAS_SE_CD"], selectGridIdx, false);
            util.Grid.setCellValue(app, "grdCaseYngbgs", "PROBM_CAS_ETC_CN", voReturnVal["PROBM_CAS_ETC_CN"], selectGridIdx, false);
        }
     });   
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInputTrprNmSearch(e){

    var comSearchInputTrprNm = e.control;
    
    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/trprInfoInqPop", "발굴대상자 정보 조회", 1280, 600, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            
            var dsList = app.lookup("dsList");
            //리턴값 설정
            dsList.setValue(0, "TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]);//대상자번호
            
            dsList.setValue(0, "TRPR_NM", voReturnVal["TRPR_NM"]);//성명
            dsList.setValue(0, "SXDC_SE_CD", voReturnVal["SXDC_SE_CD"]);//성별
            dsList.setValue(0, "TRPR_BRTH_YMD", voReturnVal["TRPR_BRTH_YMD"]);//생년월일

            dsList.setValue(0, "TRPR_TELNO", voReturnVal["TRPR_TELNO"]);//전화번호
            dsList.setValue(0, "MBL_TELNO", voReturnVal["MBL_TELNO"]);//휴대전화
            dsList.setValue(0, "EML_ADDR", voReturnVal["EML_ADDR"]);//이메일
            
            dsList.setValue(0, "MSNGR_ID_ENCPT", voReturnVal["MSNGR_ID"]);//메신저아이디
            dsList.setValue(0, "PST_ADDR", voReturnVal["PST_ADDR"]);//우편주소
            dsList.setValue(0, "DADDR", voReturnVal["DADDR"]);//상세주소
            dsList.setValue(0, "RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_SE_CD"]);//접수의뢰경로구분코드

            util.Control.redraw(app, "grpData");
        }
        
    });
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbRealConsttSelectionChange(e){
    var rdbRealConstt = e.control;

    if (rdbRealConstt.value == "99") {
        util.Control.setEnable(app, true,  ["ipbRealConsttEtc"]);  //실제상담자구분기타
    } else {
        util.Control.setEnable(app, false,  ["ipbRealConsttEtc"]);  //실제상담구분기타
        app.lookup("ipbRealConsttEtc").value = "";
    } 
    
}


/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid2Insert(e){
    var comBtnGrid2 = e.control;

    var curIdx = util.Grid.getIndex(app, "grdCaseYngbgs");
    
    var co13MngNo = util.DataSet.getValue(app, "dsList", 0, "CO13_MNG_NO");
            
    util.DataSet.setValue(app, "dsCaseYngbgs", curIdx, "CO13_MNG_NO", co13MngNo);
    
}


/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbLinkPrcsSelectionChange(e){
    var rdbLinkPrcs = e.control;

//    if (ValueUtil.isNull(rdbLinkPrcs.value)) {
//        util.Control.setEnable(app, false, ["comSearchInputRqstCours"]);  //의뢰경로명
//        app.lookup("comSearchInputRqstCours").value = "";
//    } else {
//        if (rdbLinkPrcs.value == "02") {  //연계기관 선택
//            util.Control.setEnable(app, true, ["comSearchInputRqstCours", "ipbInstNm"]);  //의뢰경로명
//        } else {
//            util.Control.setEnable(app, false, ["comSearchInputRqstCours", "ipbInstNm"]);  //의뢰경로명
//            app.lookup("comSearchInputRqstCours").value = "";
//            app.lookup("ipbInstNm").value = "";
//            app.lookup("dsList").setValue(0, "RCPT_RQST_COURS_SE_CD", "");
//        } 
//    }
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInputRqstCoursSearch(e){
    var comSearchInputRqstCours = e.control;
    
    var detailUrl = "app/itgcm/bizcmmns/popup/rqstCoursPop";
    var detailTitle = "연계처리기관조회";
    
    var voInitValue = {};
    
    util.Dialog.open(app, detailUrl, detailTitle, 1400, 760, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            var dsList = app.lookup("dsList");
            
            if ("99" == voReturnVal["RCPT_RQST_COURS_LCLAS_SE_CD"]) {
                dsList.setValue(0, "RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_LCLAS_SE_CD"]); // 접수의뢰경로구분코드
                dsList.setValue(0, "RCPT_RQST_COURS_SE_NM", voReturnVal["RCPT_RQST_COURS_LCLAS_SE_NM"]); // 접수의뢰경로구분명
            } else {
                dsList.setValue(0, "RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_SE_CD"]); // 접수의뢰경로구분코드
                dsList.setValue(0, "RCPT_RQST_COURS_SE_NM", voReturnVal["RCPT_RQST_COURS_SE_NM"]); // 접수의뢰경로구분명
            }
        }
        app.lookup("grpData").redraw();
        
    }, voInitValue);
    
}

/*
 * "대상자정보" 버튼(btnTrprInsertRead)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnTrprInsertReadClick(e){
    var btnTrprInsertRead = e.control;
    
    var dsList = app.lookup("dsList");
    
    
    if(ValueUtil.isNull(dsList.getValue(0, "TRPR_INFO_NO"))){
        
        var psTitle = "대상자정보";
        var psMsgId = "확인할 대상자가 없습니다.";
        
        util.Msg.alert(app, psMsgId, null, function(){
            
        }, psTitle);
        return false;
    }      
    
    var detailUrl    = "app/itgcm/bizcmmns/popup/trprInqInsertPop";
    var detailTtile  = "대상자 정보"
    var type         = "READ_ONLY";  // 화면속성 설정 
    var voInitValue   = {"type" : type,
                         "TRPR_INFO_NO" : dsList.getValue(0, "TRPR_INFO_NO")
                        };
                                   
    util.Dialog.open(app, detailUrl, detailTtile, 1250, 900, function(e){
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (! ValueUtil.isNull(voReturnVal)){
            
        }
        
    }, voInitValue);      
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInputRqstCours2Search(e){
    var comSearchInputRqstCours2 = e.control;
    var btn2 = e.control;
    
    /* 단위업무구분코드*/
    var initValue = { "LINK_UNT_TASKWK_SE_CD" : null};
    if(untTaskwk == 'U15'){

    }else{
        initValue = { "LINK_UNT_TASKWK_SE_CD" : untTaskwk};
    }
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자 검색", 940, 560, function(e) {
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            app.lookup("dsList").setValue(0, "PIC_NO"        , returnValue.getValue("MEMBER_NO"));              
            app.lookup("dsList").setValue(0, "PIC_NM"        , returnValue.getValue("FLNM"));
            app.lookup("dsList").setValue(0, "INST_NO"       , returnValue.getValue("INST_NO"));              
            app.lookup("dsList").setValue(0, "INST_NM"       , returnValue.getValue("INST_NM"));              
//            setTimeout(function () {
//                var dmOrgDetail = app.lookup("dmOrgDetail");
//                dmOrgDetail.setValue("PIC_ENFSN_NO", returnValue.getValue("MEMBER_NO"));  // 담당자 종사자 번호
//            }, 300);

            util.Control.redraw(app, "grpData");
        }
    },initValue);    
}
