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
var util            = createCommonUtil();
var untTaskwk       = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); 
var initValueType   = "";
var userNm          = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명
var enfsnNo         = util.Auth.getUserInfo(app, "ENFSN_NO");                 // 종사자번호
var instNo          = util.Auth.getUserInfo(app, "INST_NO");                  // 사용자 기관번호
var instNm          = util.Auth.getUserInfo(app, "INST_NM");                  // 사용자 기관번호
var groupAuthrtSeCd = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");       // 권한그룹코드

//날짜설정
var vsFormat    = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat);                          // 오늘일자
var vsToday     = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10);  // 오늘일자(YYYYMMDD)
//=================================================================================
// [Function]
//=================================================================================

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    initValueType = psType;
    if (psType == "READ") {
        util.Control.setReadOnly(app, true, ["grp1"]);
        //util.Control.setVisible(app, true , ["btnUpdate"]);        // 수정
        util.Control.setVisible(app, false , ["btnSelect", "btnRestore"]);
        
        var dmUnRegCase = app.lookup("dmUnRegCase");
        var scalas = dmUnRegCase.getValue("SRVC_RESRCE_SCLAS_SE_CD");
        var dtlSeCd = dmUnRegCase.getValue("SRVC_RESRCE_DTL_SE_CD");
        var etcNm = dmUnRegCase.getValue("SRVC_RESRCE_ETC_NM");
        if(ValueUtil.isNull(scalas)){
            app.lookup("cmbSvcLv3").visible = false;
        }
        if(ValueUtil.isNull(dtlSeCd)){
            app.lookup("cmbSvcLv4").visible = false;
        }
        if(ValueUtil.isNull(etcNm)){
            app.lookup("ipb3").visible = false;
        }
        
        // 2023.04.11 담당자, 기관의 총괄, 기관 담당자가 수정 권한 있음
        var dmUnRegCase = app.lookup("dmUnRegCase");
        var modyYn = false;
        if(dmUnRegCase.getValue("UNREGI_CASE_PIC_NO") == enfsnNo){ // 담당자
            modyYn = true;
        } else {
            if(dmUnRegCase.getValue("PIC_INST_NO") == instNo){ // 담당기관과 로그인사용자의 기관이 같음
                if(groupAuthrtSeCd == "310" || groupAuthrtSeCd == "320"){ // 총괄 또는 기관담당자
                    modyYn = true;
                }
            }
        }
        var dsPic = app.lookup("dsPic");
        for(var i = 0; i < dsPic.getRowCount(); i++){
            if(dsPic.getValue(i, "UNREGI_CASE_PIC_NO") == enfsnNo){
                modyYn = true;
            }
        }
        
        if(modyYn){
            util.Control.setVisible(app, true , ["btnUpdate"]);
        } else {
            util.Control.setVisible(app, false , ["btnUpdate"]);
        }
    } else {
        util.Control.setVisible(app, true , ["cmbSvcLv3", "cmbSvcLv4", "ipb3"]);
        util.Control.setReadOnly(app, false, ["grp1"]);
        if (psType == "CREATE") {
            util.Control.setVisible(app, true , ["btnSelect"]);
            util.Control.setVisible(app, false , ["btnUpdate", "btnRestore"]);
        } else if (psType == "UPDATE") {
            util.Control.setVisible(app, true , ["btnSelect", "btnRestore"]);            // 저장, 취소
            util.Control.setVisible(app, false , ["btnUpdate"]);
        }
    }
    util.Control.redraw(app, "grp1");
    util.Control.redraw(app, "grpFltBtns");
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    initValueType = app.getAppProperty("type");
    var cmnMultifileUpload = app.lookup("cmnMultifileUpload");
    var dmUnRegCase = app.lookup("dmUnRegCase");
    /* 2023-05-08 응용3팀 실행서비스 사업분류 목록 visible false */
    if(untTaskwk == "U07" || untTaskwk == "U08" || untTaskwk == "U09" || untTaskwk == "U10"){                          
        util.Control.setVisible (app, false , "grpExcnSrvcBizClList");
    } else {
        /* 2023-05-08 응용3팀외 실행서비스 사업분류 목록 visible true */
        util.Control.setVisible (app, true , "grpExcnSrvcBizClList");
        
        util.Control.redraw(app, "grpExcnSrvcBizClList");
    }
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            app.lookup("dsSrvcResrceMlsfcSeCd").setFilter("CMMNS_CD_VALUE == ''");
            app.lookup("dsSrvcResrceSclasSeCd").setFilter("CMMNS_CD_VALUE == ''");
            app.lookup("dsSrvcResrceDtlSeCd").setFilter("CMMNS_CD_VALUE == ''");
            if(initValueType == "READ"){
                // 목록에서 넘어온 데이터
                var initData = app.getAppProperty("data");
                dmUnRegCase.setValue("UNREGI_CASE_NO", initData["UNREGI_CASE_NO"]);
                dmUnRegCase.setValue("SPRT_BGNG_YMD", initData["SPRT_BGNG_YMD"]);
                dmUnRegCase.setValue("SPRT_END_YMD", initData["SPRT_END_YMD"]);
                dmUnRegCase.setValue("SPRT_BGNG_HR", initData["SPRT_BGNG_HR"]);
                dmUnRegCase.setValue("SPRT_END_HR", initData["SPRT_END_HR"]);
                dmUnRegCase.setValue("PLACE_NM", initData["PLACE_NM"]);
                dmUnRegCase.setValue("SRVC_PVSN_MTHD_SE_CD", initData["SRVC_PVSN_MTHD_SE_CD"]);
                
                var srcvL = initData["SRVC_RESRCE_LCLAS_SE_CD"];
                var srcvM = initData["SRVC_RESRCE_MLSFC_SE_CD"];
                var srcvS = initData["SRVC_RESRCE_SCLAS_SE_CD"];
                dmUnRegCase.setValue("SRVC_RESRCE_LCLAS_SE_CD", srcvL);
                dmUnRegCase.setValue("SRVC_RESRCE_MLSFC_SE_CD", srcvM);
                dmUnRegCase.setValue("SRVC_RESRCE_SCLAS_SE_CD", srcvS);
                dmUnRegCase.setValue("SRVC_RESRCE_DTL_SE_CD", initData["SRVC_RESRCE_DTL_SE_CD"]);
                dmUnRegCase.setValue("SRVC_RESRCE_ETC_NM", initData["SRVC_RESRCE_ETC_NM"]);
                dmUnRegCase.setValue("UNREGI_CASE_PIC_NO", initData["PIC_NO"]);
                dmUnRegCase.setValue("PIC_NM", initData["PIC_NM"]);
                dmUnRegCase.setValue("PIC_INST_NO", initData["PIC_INST_NO"]);
                dmUnRegCase.setValue("PIC_INST_NM", initData["PIC_INST_NM"]);
                dmUnRegCase.setValue("SPRT_TTL_NM", initData["SPRT_TTL_NM"]);
                dmUnRegCase.setValue("SPRT_CN", initData["SPRT_CN"]);
                dmUnRegCase.setValue("ELESCH_STDENT_MALE_NOPE", initData["ELESCH_STDENT_MALE_NOPE"]);
                dmUnRegCase.setValue("ELESCH_STDENT_FEMALE_NOPE", initData["ELESCH_STDENT_FEMALE_NOPE"]);
                dmUnRegCase.setValue("MSKUL_STDENT_MALE_NOPE", initData["MSKUL_STDENT_MALE_NOPE"]);
                dmUnRegCase.setValue("MSKUL_STDENT_FEMALE_NOPE", initData["MSKUL_STDENT_FEMALE_NOPE"]);
                dmUnRegCase.setValue("HGSCHL_STDENT_MALE_NOPE", initData["HGSCHL_STDENT_MALE_NOPE"]);
                dmUnRegCase.setValue("HGSCHL_STDENT_FEMALE_NOPE", initData["HGSCHL_STDENT_FEMALE_NOPE"]);
                dmUnRegCase.setValue("UNIVA_STDENT_MALE_NOPE", initData["UNIVA_STDENT_MALE_NOPE"]);
                dmUnRegCase.setValue("UNIVA_STDENT_FEMALE_NOPE", initData["UNIVA_STDENT_FEMALE_NOPE"]);
                dmUnRegCase.setValue("ELESCH_OSCHL_MALE_NOPE", initData["ELESCH_OSCHL_MALE_NOPE"]);
                dmUnRegCase.setValue("ELESCH_OSCHL_FEMALE_NOPE", initData["ELESCH_OSCHL_FEMALE_NOPE"]);
                dmUnRegCase.setValue("MSKUL_OSCHL_MALE_NOPE", initData["MSKUL_OSCHL_MALE_NOPE"]);
                dmUnRegCase.setValue("MSKUL_OSCHL_FEMALE_NOPE", initData["MSKUL_OSCHL_FEMALE_NOPE"]);
                dmUnRegCase.setValue("HGSCHL_OSCHL_MALE_NOPE", initData["HGSCHL_OSCHL_MALE_NOPE"]);
                dmUnRegCase.setValue("HGSCHL_OSCHL_FEMALE_NOPE", initData["HGSCHL_OSCHL_FEMALE_NOPE"]);
                dmUnRegCase.setValue("UNIVA_OSCHL_MALE_NOPE", initData["UNIVA_OSCHL_MALE_NOPE"]);
                dmUnRegCase.setValue("UNIVA_OSCHL_FEMALE_NOPE", initData["UNIVA_OSCHL_FEMALE_NOPE"]);
                dmUnRegCase.setValue("AGRDHS_IOCPTN_MALE_NOPE", initData["AGRDHS_IOCPTN_MALE_NOPE"]);
                dmUnRegCase.setValue("AGRDHS_EMPYMN_MALE_NOPE", initData["AGRDHS_EMPYMN_MALE_NOPE"]);
                dmUnRegCase.setValue("AGRDHS_IOCPTN_FEMALE_NOPE", initData["AGRDHS_IOCPTN_FEMALE_NOPE"]);
                dmUnRegCase.setValue("AGRDHS_EMPYMN_FEMALE_NOPE", initData["AGRDHS_EMPYMN_FEMALE_NOPE"]);
                dmUnRegCase.setValue("PARNTS_PRTCR_MALE_NOPE", initData["PARNTS_PRTCR_MALE_NOPE"]);
                dmUnRegCase.setValue("LEADER_MALE_NOPE", initData["LEADER_MALE_NOPE"]);
                dmUnRegCase.setValue("PEPL_MALE_NOPE", initData["PEPL_MALE_NOPE"]);
                dmUnRegCase.setValue("PARNTS_PRTCR_FEMALE_NOPE", initData["PARNTS_PRTCR_FEMALE_NOPE"]);
                dmUnRegCase.setValue("LEADER_FEMALE_NOPE", initData["LEADER_FEMALE_NOPE"]);
                dmUnRegCase.setValue("PEPL_FEMALE_NOPE", initData["PEPL_FEMALE_NOPE"]);
                dmUnRegCase.setValue("SPRT_RESULT_CN", initData["SPRT_RESULT_CN"]);
                dmUnRegCase.setValue("ATFINO", initData["ATFINO"]);
                
                dmUnRegCase.setValue("UNT_TASKWK_SE_CD", initData["UNT_TASKWK_SE_CD"]);
                dmUnRegCase.setValue("SRVC_PVSN_NO", initData["SRVC_PVSN_NO"]);
                
                app.lookup("dsSrvcResrceMlsfcSeCd").setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 2) =='" + srcvL + "'");
                app.lookup("dsSrvcResrceSclasSeCd").setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 2) =='" + srcvM + "'");
                app.lookup("dsSrvcResrceDtlSeCd").setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 6) =='" + srcvS + "'");
                
                if("" != initData["ATFINO"] || undefined != initData["ATFINO"]) {
                    cmnMultifileUpload.setAppProperty("atfino", initData["ATFINO"]);
                    cmnMultifileUpload.setAppProperty("atcmflClNm", "0");
                    cmnMultifileUpload.callAppMethod("getFiles");
                } else {
                    cmnMultifileUpload.setAppProperty("atfino", "");
                    cmnMultifileUpload.setAppProperty("atcmflClNm", "0");
                    cmnMultifileUpload.callAppMethod("getFiles");
                }
                doBizList(initData["UNREGI_CASE_NO"]); // 사업목록 조회
            } else {
                dmUnRegCase.setValue("UNT_TASKWK_SE_CD", untTaskwk);
                dmUnRegCase.setValue("UNREGI_CASE_PIC_NO", enfsnNo);
                dmUnRegCase.setValue("PIC_NM", userNm);
                dmUnRegCase.setValue("PIC_INST_NO", instNo);
                dmUnRegCase.setValue("PIC_INST_NM", instNm);
                
                // 로그인 사용자를 담당자 목록에 추가
                var dsPic = app.lookup("dsPic");
                dsPic.addRow();
                dsPic.setValue(0, "UNREGI_CASE_PIC_NO", enfsnNo);
                dsPic.setValue(0, "PIC_NM_ENCPT", userNm);
                dsPic.setValue(0, "PIC_INST_NO", instNo);
                dsPic.setValue(0, "PIC_INST_NM", instNm);
                dsPic.setValue(0, "PCHPRS_YN", "Y");
                dsPic.setValue(0, "UNT_TASKWK_SE_CD", untTaskwk);
                util.Control.redraw(app, "grdPic");
            }
            fn_setDtlCrud(initValueType);
            onNbeValueChange();
        }
    });
}

function doBizList(unregiCaseNo) {
    app.lookup("dmParam").setValue("UNREGI_CASE_NO", unregiCaseNo);
    
    /* 사업목록 조회 */
    util.Submit.send(app, "subBizReg", function(pbSuccess) {
        if (pbSuccess) {
            /* 담당자 조회 */
            util.Submit.send(app, "subPic", function(pbSuccess) {
                if (pbSuccess) {
                    getTrpr();
                }
            });
        }
    });
}

/*
 * 미등록사례사례대상자 조회
 */

function getTrpr(){
    util.Submit.send(app, "subTrpr", function(pbSuccess) {
        if (pbSuccess) {
            var dsCaseTrprList = app.lookup("dsCaseTrprList");
            if(dsCaseTrprList.getRowCount() > 0){
                app.lookup("dmResrceNo").setValue("RESRCE_NO", dsCaseTrprList.getValue(0, "RESRCE_NO"));
                app.lookup("dmResrceNo").setValue("RESRCE_NM", dsCaseTrprList.getValue(0, "RESRCE_NM"));
            }
            util.Control.redraw(app, "grpCaseTrprList");
        }
    });
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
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

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv1SelectionChange(e){
    var cmbSvcLv1 = e.control;
    var cmbSvcLv1 = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    
    var vcCmbSvcLv2 = app.lookup("cmbSvcLv2");
    var vcCmbSvcLv3 = app.lookup("cmbSvcLv3");
    var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");
    
    /*
     * TODO 공통코드에 부모값 존재시 상위코드로 데이터를 분류합니다.
     * 현재는 공통코드에 부모값이 존재하지 않기때문에 substring으로 분할하여 사용합니다.
     * 
     * putValue api는 데이터 변경이후 후속 이벤트를 발생시키지 않습니다.
     * setValue로 데이터 변경시 selection-change 이벤트가 발생됩니다.
     * 
     * 콤보박스의 filter 조건은 스크립트는 아래와 같이 적용하며
     * propertie창의 filterExp 속성값으로도 적용가능합니다.
     * 상세 화면은 스크립트로 적용하지 않고 filterExp로 적용했으니 참고바랍니다.
     * 권장사항은 filterExp에서 적용하는 방식입니다.(load, selection-change 에서 각각 걸어줄 필요가 없음)
     */
    
    app.lookup("dsSrvcResrceMlsfcSeCd").setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 2) =='" + vsNewVal + "'");
    app.lookup("dsSrvcResrceSclasSeCd").setFilter("CMMNS_CD_VALUE == ''");
    app.lookup("dsSrvcResrceDtlSeCd").setFilter("CMMNS_CD_VALUE == ''");
    // 대분류 변경시 하위 콤보 초기화
    vcCmbSvcLv2.putValue("");
    vcCmbSvcLv3.putValue("");
    vcCmbSvcLv4.putValue("");
    app.lookup("ipb3").enabled = false;
    app.lookup("ipb3").value = "";
    util.Control.redraw(app, "grpSearch");
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv2SelectionChange(e) {
    var cmbSvcLv2 = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    var vcCmbSvcLv3 = app.lookup("cmbSvcLv3");
    var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");
    
    app.lookup("dsSrvcResrceSclasSeCd").setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 2) =='" + vsNewVal + "'");
    app.lookup("dsSrvcResrceDtlSeCd").setFilter("CMMNS_CD_VALUE == ''");
    
    vcCmbSvcLv3.putValue("");
    vcCmbSvcLv4.putValue("");
    
    var vsNewlabel = vaNewSelt[0].label;
    if(vsNewlabel == "기타(텍스트 입력)"){ // 기타코드가 다 다름. 텍스트로 구분
        app.lookup("ipb3").enabled = true;
    } else {
        app.lookup("ipb3").enabled = false;
        app.lookup("ipb3").value = "";
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv3SelectionChange(e) {
    var cmbSvcLv3 = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");
    
    app.lookup("dsSrvcResrceDtlSeCd").setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 6) =='" + vsNewVal + "'");
    
    vcCmbSvcLv4.putValue("");
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click(e){
    var sipb1 = e.control;
    
    var selIdx = app.lookup("grdBizReg").getSelectedRowIndex();

    if(initValueType == "CREATE" || initValueType == "UPDATE"){

        //사업등록TAB 실행사업명 검색팝업 호출
        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/srvcExcnBizListPop", "실행사업 조회", 1280, 700, function(e) {

            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;            

            if(!ValueUtil.isNull(voReturnVal)){
                var dsBizReg = app.lookup("dsBizReg");

                for(var i=0; i<dsBizReg.getRowCount(); i++) {
                    var srvcExcnBizNo = dsBizReg.getValue(i, "SRVC_EXCN_BIZ_NO");
                    if(srvcExcnBizNo == voReturnVal["SRVC_EXCN_BIZ_NO"]) {
                        util.Msg.alert(app, "해당 실행사업이 존재합니다.\n다시 선택해주십시요.");
                        return;
                    }
                }
                //리턴값 설정
                dsBizReg.setValue(selIdx, "SRVC_BIZ_NO"         , voReturnVal["SRVC_BIZ_NO"]);      //서비스사업번호
                dsBizReg.setValue(selIdx, "SRVC_BIZ_NM"         , voReturnVal["SRVC_BIZ_NM"]);      //서비스사업명
                dsBizReg.setValue(selIdx, "BIZ_YR"              , voReturnVal["BIZ_YR"]);           //사업연도
                dsBizReg.setValue(selIdx, "BIZ_CL_SE_CD"        , voReturnVal["BIZ_CL_SE_CD"]);     //사업분류구분코드
                dsBizReg.setValue(selIdx, "SRVC_EXCN_BIZ_NO"    , voReturnVal["SRVC_EXCN_BIZ_NO"]); //실행사업번호
                dsBizReg.setValue(selIdx, "SRVC_EXCN_BIZ_NM"    , voReturnVal["SRVC_EXCN_BIZ_NM"]); //실행사업명
                dsBizReg.setValue(selIdx, "BIZ_BGNG_YMD"        , voReturnVal["BIZ_BGNG_YMD"]);     //사업시작일자
                dsBizReg.setValue(selIdx, "BIZ_END_YMD"         , voReturnVal["BIZ_END_YMD"]);      //사업종료일자

                util.Control.redraw(app, "grpContsDef");                
            }            
        });
    }
}

/*
 * "저장" 버튼(btnSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick2(e){
    var validationChk = chkVal();
    if(validationChk){
        
        util.Msg.confirm(app, "저장 하시겠습니까?", null, function(){
            var vcfld = app.lookup("cmnMultifileUpload");
            vcfld.send(doSave);
            
        }, function(){
            
            util.Msg.alert(app, "저장이 취소되었습니다.", null, function(){
                
            }, "저장취소");
            
        }, "저장확인", null, null);
    }
}

function doSave() {
    var vcfld = app.lookup("cmnMultifileUpload");
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess) {
            doBizList(app.lookup("dmParam").getValue("UNREGI_CASE_NO"));
            app.lookup("dmUnRegCase").setValue("UNREGI_CASE_NO", app.lookup("dmParam").getValue("UNREGI_CASE_NO"));
            app.lookup("dmUnRegCase").setValue("SRVC_PVSN_NO", app.lookup("dmParam").getValue("SRVC_PVSN_NO"));
            util.Msg.alert(app, "저장 되었습니다.");
            
            fn_setDtlCrud("READ");
        }
    });
}

// validation 체크
function chkVal(){
    var dmUnRegCase = app.lookup("dmUnRegCase");
    if(ValueUtil.isNull(dmUnRegCase.getValue("SPRT_BGNG_YMD")) || ValueUtil.isNull(dmUnRegCase.getValue("SPRT_END_YMD"))){
        util.Msg.alert(app, "지원기간을 입력해 주세요.");
        return false;
    }
    
    if(!ValueUtil.isNull(dmUnRegCase.getValue("SPRT_BGNG_HR")) || !ValueUtil.isNull(dmUnRegCase.getValue("SPRT_END_HR"))){
        var sprtBgngHr = dmUnRegCase.getValue("SPRT_BGNG_HR");
        var sprtEndHr = dmUnRegCase.getValue("SPRT_END_HR");
        var bgngHH = sprtBgngHr.substr(0,2);
        var bgngMI = sprtBgngHr.substr(2,2);
        var endHH = sprtEndHr.substr(0,2);
        var endMI = sprtEndHr.substr(2,2);
        if(ValueUtil.isNull(bgngHH) || ValueUtil.isNull(bgngMI) || ValueUtil.isNull(endHH) || ValueUtil.isNull(endMI)){
            util.Msg.alert(app, "지원시간의 시간형식이 맞지 않습니다.");
            return false;
        }
        if(bgngHH >= 24 || bgngMI >= 60 || endHH >= 24 || endMI >= 60){
            util.Msg.alert(app, "지원시간의 시간형식이 맞지 않습니다.");
            return false;
        }
        if(sprtBgngHr >= sprtEndHr){
            util.Msg.alert(app, "지원시간의 시작시간은\n종료시간 전이어야 합니다.");
            return false;
        }
    }
    
    if(ValueUtil.isNull(dmUnRegCase.getValue("SRVC_PVSN_MTHD_SE_CD"))){
        util.Msg.alert(app, "제공방식을 선택해 주세요.");
        return false;
    }
    
    if(ValueUtil.isNull(dmUnRegCase.getValue("SRVC_RESRCE_MLSFC_SE_CD"))){
        util.Msg.alert(app, "서비스분류를 선택해 주세요.");
        return false;
    }
    
    if(dmUnRegCase.getValue("SRVC_RESRCE_MLSFC_SE_CD") == "0108" || dmUnRegCase.getValue("SRVC_RESRCE_MLSFC_SE_CD") == "0207"
        || dmUnRegCase.getValue("SRVC_RESRCE_MLSFC_SE_CD") == "0304" || dmUnRegCase.getValue("SRVC_RESRCE_MLSFC_SE_CD") == "0405"
        || dmUnRegCase.getValue("SRVC_RESRCE_MLSFC_SE_CD") == "0506" || dmUnRegCase.getValue("SRVC_RESRCE_MLSFC_SE_CD") == "0606"
        || dmUnRegCase.getValue("SRVC_RESRCE_MLSFC_SE_CD") == "0708" || dmUnRegCase.getValue("SRVC_RESRCE_MLSFC_SE_CD") == "0806"
        || dmUnRegCase.getValue("SRVC_RESRCE_MLSFC_SE_CD") == "0903" || dmUnRegCase.getValue("SRVC_RESRCE_MLSFC_SE_CD") == "1004"
        || dmUnRegCase.getValue("SRVC_RESRCE_MLSFC_SE_CD") == "1110"){ // 기타(텍스트입력)
        if(ValueUtil.isNull(dmUnRegCase.getValue("SRVC_RESRCE_ETC_NM"))){
            util.Msg.alert(app, "서비스분류 기타내용을 선택해 주세요.");
            return false;    
        }
    }
    
    if(ValueUtil.isNull(dmUnRegCase.getValue("SPRT_TTL_NM"))){
        util.Msg.alert(app, "지원제목을 선택해 주세요.");
        return false;
    }
    
    var dsPic = app.lookup("dsPic");
    for(var i = 0; i < dsPic.getRowCount(); i++){
        if(ValueUtil.isNull(dsPic.getValue(i, "UNREGI_CASE_PIC_NO"))){
            util.Msg.alert(app, "담당자 목록의 담당자명을 선택해 주세요.");
            return false;
        }
    }
    
    var dsBizReg = app.lookup("dsBizReg");
    if(dsBizReg.getRowCount() > 0){
        for(var i = 0; i < dsBizReg.getRowCount(); i++){
            if(ValueUtil.isNull(dsBizReg.getValue(i, "SRVC_EXCN_BIZ_NO"))){
                util.Msg.alert(app, "사업등록 목록의 실행사업명을 선택해 주세요.");
                return false;
            }
        }
    }
    
    var dsExcnSrvcBizClList = app.lookup("dsExcnSrvcBizClList");
    if(dsExcnSrvcBizClList.getRowCount() > 0){
        for(var i = 0; i < dsExcnSrvcBizClList.getRowCount(); i++){
            if(ValueUtil.isNull(dsExcnSrvcBizClList.getValue(i, "EXCN_SRVC_DETAIA_BIZ_NO"))){
                util.Msg.alert(app, "실행서비스 사업분류 목록의\n실행서비스 세부사업명을 선택해 주세요.");
                return false;
            }
        }
    }
    
    var dsCaseTrprList = app.lookup("dsCaseTrprList");
    if(dsCaseTrprList.getRowCount() > 0){
        for(var i = 0; i < dsCaseTrprList.getRowCount(); i++){
            if(ValueUtil.isNull(dsCaseTrprList.getValue(i, "TRPR_NM"))){
                util.Msg.alert(app, "사례대상자 목록의\n사례대상자명을 선택해 주세요.");
                return false;
            }
        }
    }
    
    if(ValueUtil.isNull(dmUnRegCase.getValue("SPRT_CN"))){
        util.Msg.alert(app, "지원내용을 선택해 주세요.");
        return false;
    }
    
    return true;
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbeValueChange(e){
    var dmUnRegCase = app.lookup("dmUnRegCase");
    var dmUnRegCaseCol = dmUnRegCase.getColumnNames();
    var maleTotSum = 0;
    var femaleTotSum = 0;
    for(var i = 0; i < dmUnRegCaseCol.length; i++){
        var colNm = dmUnRegCaseCol[i];
        if(colNm.indexOf("_MALE_NOPE") > -1){
            maleTotSum += ValueUtil.fixNumber(dmUnRegCase.getValue(colNm));
        }
        if(colNm.indexOf("_FEMALE_NOPE") > -1){
            femaleTotSum += ValueUtil.fixNumber(dmUnRegCase.getValue(colNm));
        }
    }
    app.lookup("maleSum").value = maleTotSum;
    app.lookup("femaleSum").value = femaleTotSum;
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput2Search(e){
    var selIdx   = util.Grid.getIndex(app, "grdExcnSrvcBizClList");

    var voInitValue = {"UNT_TASKWK_SE_CD" : untTaskwk};
    var dsExcnSrvcBizClList   = app.lookup("dsExcnSrvcBizClList");

    //프로그램조회
    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/detaiaBizListPop", "세부사업목록조회", 1300, 648, function(e){
        
        //콜백함수
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            for(var i=0; i<dsExcnSrvcBizClList.getRowCount(); i++) {
                var ExcnSrvcExcnBizNo = dsExcnSrvcBizClList.getValue(i, "EXCN_SRVC_DETAIA_BIZ_NO");
                if(ExcnSrvcExcnBizNo == voReturnVal["EXCN_SRVC_DETAIA_BIZ_NO"]) {
                    util.Msg.alert(app, "해당 세부사업이 존재합니다.\n다시 선택해주십시요.");
                    return;
                }
            }
            
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_YR"                  , voReturnVal["BIZ_YR"]);                   // 사업연도
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_CL_SE_CD"            , voReturnVal["BIZ_CL_SE_CD"]);             // 사업분류구분코드
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_BIZ_CL_NO"     , voReturnVal["EXCN_SRVC_BIZ_CL_NO"]);      // 실행서비스사업분류번호
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "SRVC_BIZ_NM"             , voReturnVal["SRVC_BIZ_NM"]);              // 실행서비스사업분류명
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_DETAIA_BIZ_NO" , voReturnVal["EXCN_SRVC_DETAIA_BIZ_NO"]);  // 실행서비스세부사업번호
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_DETAIA_BIZ_NM" , voReturnVal["EXCN_SRVC_DETAIA_BIZ_NM"]);  // 실행서비스세부사업명
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_BGNG_YMD"            , voReturnVal["BIZ_BGNG_YMD"]);             // 사업연도
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_END_YMD"             , voReturnVal["BIZ_END_YMD"]);              // 사업분류구분코드
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BGT_EXCN_AMT"            , voReturnVal["BGT_EXCN_AMT"]);             // 실행서비스사업분류번호
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_DETAIA_BIZ_CL_SE_CD", voReturnVal["EXCN_SRVC_DETAIA_BIZ_CL_SE_CD"]); // 삭제여부

            util.Control.redraw(app, "grdExcnSrvcBizClList");
        }        
    }, voInitValue);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput5Search(e){
        var initValue = { "LINK_UNT_TASKWK_SE_CD" : untTaskwk , "changeOnly" : false} ;

        //종사자(담당자)검색
        util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {

            var dialog = e.control;
            var picIdx = app.lookup("grdPic").getSelectedRowIndex();
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                var dsPic = app.lookup("dsPic");

                for(var i=0; i<dsPic.getRowCount(); i++) {
                    var casePicNo = dsPic.getValue(i, "UNREGI_CASE_PIC_NO");
                    if(casePicNo == voReturnVal.getValue("MEMBER_NO")) {
                        util.Msg.alert(app, "해당 담당자가 존재합니다.\n다시 선택해주십시요.");
                        return;
                    }
                }

                //리턴값 설정
                dsPic.setValue(picIdx, "PIC_NM_ENCPT",          voReturnVal.getValue("FLNM"));      //종사자명(FLNM_ENCPT)
                dsPic.setValue(picIdx, "UNREGI_CASE_PIC_NO",    voReturnVal.getValue("MEMBER_NO")); //종사자번호(MEMBER_NO)
                dsPic.setValue(picIdx, "PIC_INST_NM",           voReturnVal.getValue("INST_NM"));   //기관명(INST_NM)
                dsPic.setValue(picIdx, "PIC_INST_NO",           voReturnVal.getValue("INST_NO"));   //기관번호(INST_NO)
                dsPic.setValue(picIdx, "PCHPRS_YN",             "N");                               //주 담당자 여부

                util.Control.redraw(app, "grpInsert");

            }
        }, initValue);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComsearchinput2Search(e){
    //자원제공서비스검색
    var voInitValue = { "SRVC_YR"         : vsToday.substring(0,4),
                        "GR_TRGT_SRVC_YN" : "Y" };

        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/srvcResrcePop", "자원제공서비스분류 검색", 1280, 610, function(e){
    
            //콜백함수
            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;
    
            if(!ValueUtil.isNull(voReturnVal)){
                var dmResrceNo = app.lookup("dmResrceNo");
    
                dmResrceNo.setValue("RESRCE_NO", voReturnVal["RESRCE_NO"]);        //자원번호
                dmResrceNo.setValue("RESRCE_NM", voReturnVal["PVSN_RESRCE_NM"]);   //자원제공서비스명
                var dsCaseTrprList = app.lookup("dsCaseTrprList");
                if(dsCaseTrprList.getRowCount() > 0){
                    var oldResrceNo = dsCaseTrprList.getValue(0, "RESRCE_NO");         //기존 자원번호
                    if(voReturnVal["RESRCE_NO"] != oldResrceNo){  // 자원번호가 수정된 경우
                        for(var i = 0; i < dsCaseTrprList.getRowCount(); i++){  // 사례대상자리스트에 자원번호 수정
                            dsCaseTrprList.setValue(i, "RESRCE_NO", voReturnVal["RESRCE_NO"]);
                            dsCaseTrprList.setValue(i, "RESRCE_NM", voReturnVal["PVSN_RESRCE_NM"]);
                        }
                    }    
                }
                
            }
            util.Control.redraw(app, "comsearchinput2");
        }, voInitValue);
}

/*
 * 사용자 정의 컨트롤에서 beforeInsert 이벤트 발생 시 호출.
 * 신규버튼 클릭전 호출 이벤트(신규 행 추가전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComGridBtn3BeforeInsert(e){
    var dmResrceNo = app.lookup("dmResrceNo");
    if(ValueUtil.isNull(dmResrceNo.getValue("RESRCE_NO"))){
        e.preventDefault();
        util.Msg.alert(app, "자원제공서비스명을 먼저 선택하셔야 합니다.");
    }
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComGridBtn3BeforeDelete(e){
    var comGridBtn3 = e.control;
    var nIdx     = util.Grid.getIndex(app, "grdCaseTrprList");
    var casePrgrsSttsSeCd = app.lookup("dsCaseTrprList").getValue(nIdx, "CASE_PRGRS_STTS_SE_CD")
    if(casePrgrsSttsSeCd == "04" || casePrgrsSttsSeCd == "08"){ // 종결 || 사례(사후)관리종결
        util.Msg.alert(app, "종결된 사례대상자는 삭제 할 수 없습니다.");
        e.preventDefault();
    }
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click(e){
    var sipb2 = e.control;
    
    var nIdx     = util.Grid.getIndex(app, "grdCaseTrprList");
    var rowState = util.DataSet.getRowStateString(app, "dsCaseTrprList", nIdx);
    var initValue   = {
                "TRMN_YN" : "N"
            }
    if(rowState == "I") {

        //사례대상자조회(단위업무구분코드(UNT_TASKWK_SE_CD)가 접속자와 동일하고, 사례진행상태구분코드(CASE_PRGRS_STTS_SE_CD)가 '01'or'02'인 사례대상자를 조회
        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/caseTrprInfoInqPop", "사례대상자정보 조회", 1200, 600, function(e) {

            var dsCaseTrprList = app.lookup("dsCaseTrprList");

            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;

            if (!ValueUtil.isNull(voReturnVal)) {
                for(var i=0; i<voReturnVal.length; i++) {
                    for(var j=0; j<dsCaseTrprList.getRowCount(); j++) {
                        var sCaseMngNo    = dsCaseTrprList.getValue(j, "CASE_MNG_NO");
                        var sCaseMngOdrno = dsCaseTrprList.getValue(j, "CASE_MNG_ODRNO");

                        if(sCaseMngNo    == voReturnVal[i]["CASE_MNG_NO"] &&
                           sCaseMngOdrno == voReturnVal[i]["CASE_MNG_ODRNO"]) {
                            util.Msg.alert(app, "해당 사례대상자가 존재합니다.\n다시 선택해주십시요.");
                            return;
                        }
                    }

                    var cnt = -1;
                    if(i == 0) {
                        cnt = nIdx;
                    } else {
                        dsCaseTrprList.addRow();
                        var cnt = util.Grid.getRowCount(app, "grdCaseTrprList")-1;
                    }
                    
                    dsCaseTrprList.setValue(cnt, "RESRCE_NO"                 , app.lookup("dmResrceNo").getValue("RESRCE_NO")); //자원번호
                    dsCaseTrprList.setValue(cnt, "TRPR_NM"                   , voReturnVal[i]["TRPR_NM"]);               //성명
                    dsCaseTrprList.setValue(cnt, "TRPR_BRTH_YMD"             , voReturnVal[i]["TRPR_BRTH_YMD"]);         //생년월일
                    dsCaseTrprList.setValue(cnt, "SXDC_SE_CD"                , voReturnVal[i]["SXDC_SE_CD"]);            //성별
                    dsCaseTrprList.setValue(cnt, "TRPR_INFO_NO"              , voReturnVal[i]["TRPR_INFO_NO"]);          //대상자번호
                    dsCaseTrprList.setValue(cnt, "CASE_MNG_NO"               , voReturnVal[i]["CASE_MNG_NO"]);           //사례관리번호
                    dsCaseTrprList.setValue(cnt, "CASE_MNG_ODRNO"            , voReturnVal[i]["CASE_MNG_ODRNO"]);        //사례관리차수
                    dsCaseTrprList.setValue(cnt, "CASE_BGNG_YMD"             , voReturnVal[i]["CASE_BGNG_YMD"]);         //사례시작일자
                    dsCaseTrprList.setValue(cnt, "CASE_TRMN_YMD"             , voReturnVal[i]["CASE_TRMN_YMD"]);         //사례종결일자
                    dsCaseTrprList.setValue(cnt, "CASE_PIC_NO"               , voReturnVal[i]["CASE_PIC_NO"]);           //사례담당자번호
                    dsCaseTrprList.setValue(cnt, "CASE_PIC_NM"               , voReturnVal[i]["CASE_PIC_NM"]);           //사례담당자명
                    dsCaseTrprList.setValue(cnt, "PIC_INST_NO"               , voReturnVal[i]["PIC_INST_NO"]);           //담당자기관번호
                    dsCaseTrprList.setValue(cnt, "PIC_INST_NM"               , voReturnVal[i]["PIC_INST_NM"]);           //담당자기관명
                    dsCaseTrprList.setValue(cnt, "ACBG_SE_CD"                , voReturnVal[i]["ACBG_SE_CD"]);            //학력구분
                    dsCaseTrprList.setValue(cnt, "GRDTN_STTS_SE_CD"          , voReturnVal[i]["GRDTN_STTS_SE_CD"]);      //졸업상태구분
                    dsCaseTrprList.setValue(cnt, "DDLN_CRTR_YMD"             , voReturnVal[i]["DDLN_CRTR_YMD"]);         //마감기준년월
                    dsCaseTrprList.setValue(cnt, "INST_NO"                   , voReturnVal[i]["INST_NO"]);               //기관번호
                    dsCaseTrprList.setValue(cnt, "UNT_TASKWK_SE_CD"          , voReturnVal[i]["UNT_TASKWK_SE_CD"]);      //단위업무구분코드
                    dsCaseTrprList.setValue(cnt, "DDLN_YM"                   , voReturnVal[i]["DDLN_YM"]);               //마감년월
                    dsCaseTrprList.setValue(cnt, "DDLN_YN"                   , voReturnVal[i]["DDLN_YN"]);               //마감여부
                    dsCaseTrprList.setValue(cnt, "DDLN_APLCN_CRTR_SE_CD"     , voReturnVal[i]["DDLN_APLCN_CRTR_SE_CD"]); //마감적용기준구분코드
                    dsCaseTrprList.setValue(cnt, "CASE_MNG_NO_ODRNO"     , (voReturnVal[i]["CASE_MNG_NO"] + voReturnVal[i]["CASE_MNG_NO"])); 
                    
                    
                    dsCaseTrprList.setValue(cnt, "CASE_PRGRS_STTS_TYPE_SE_CD", "01");                                    //사례진행상태유형구분코드(01:사례관리)
                }

                util.Control.redraw(app, "grpCaseTrprList");

                util.Grid.selectRow(app, "grdCaseTrprList", 0, false);
            }
        }, initValue);
    }    
    
}

