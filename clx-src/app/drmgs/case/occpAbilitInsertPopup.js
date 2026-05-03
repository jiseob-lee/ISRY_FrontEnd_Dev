/************************************************
 * @파일명 : caseOutcInsertPopup.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 6. 30. 오후 5:23:55
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var instType   = util.Auth.getUserInfo(app, "INST_TYPE_SE_CD")  //기관유형
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grpData")) return false;
    //app.lookup('dmOutcomeDetail').setValue('BEFFAT_GRDNG_SCORE', app.lookup('opt17').value);
    //app.lookup('dmOutcomeDetail').setValue('AFTFCT_GRDNG_SCORE', app.lookup('opt18').value);
    var dsOccpOutList = app.lookup("dsOccpOutList");
    for(var i = 0; i < dsOccpOutList.getRowCount(); i++){
        var outcCn = dsOccpOutList.getValue(i, "OUTC_CN");
        if(ValueUtil.isNull(outcCn)){
            util.Msg.alert(app, "직업역량강화 성과달성 목록의 \n성과내용을 선택해 주세요.");
            return;
        }
    }
    var dmOutcomeDetail = app.lookup("dmOutcomeDetail");
    var lclas = dmOutcomeDetail.getValue("OCCP_ABILIT_STRNGT_MDSTRM_FAILR_CS_LCLAS_SE_CD");
    var sclas = dmOutcomeDetail.getValue("OCCP_ABILIT_STRNGT_MDSTRM_FAILR_CS_SCLAS_SE_CD");
    var etcCn = dmOutcomeDetail.getValue("OCCP_ABILIT_STRNGT_MDSTRM_FAILR_CS_ETC_CN");
    if(app.lookup("cmbFailrCs3").enabled){
        if(ValueUtil.isNull(lclas) || lclas == "none"){
            util.Msg.alert(app, "중도탈락사유 대분류를\n선택해 주세요.");
            return;
        }
        if(ValueUtil.isNull(sclas) || sclas == "none"){
            util.Msg.alert(app, "중도탈락사유 소분류를\n선택해 주세요.");
            return;
        }
    }
    
    if(app.lookup("중도탈락사유기타그룹").visible){
        if(ValueUtil.isNull(etcCn)){
            util.Msg.alert(app, "중도탈락사유 기타내용을\n입력해 주세요.");
            return;
        }
    }
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            util.Msg.notify(app, "INF-M000", "저장되었습니다.");
        }
    });
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
  /*  
    // 버튼권한 처리
    util.Auth.setBtnUseAuth(app, "btn3");

    if (instType == '1' || instType == '4'){ // 22.09.23 최두일 - 기관유형에 따른 권한
        util.Control.setReadOnly(app, true , 'grpData');
        util.Control.setVisible(app, false, "comBtnGrid4");
    }else {
        util.Control.setReadOnly(app, false , 'grpData');
        util.Control.setVisible(app, true, "comBtnGrid4");
    }
   */ 
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var initValue = app.getHostProperty("initValue");
    var voInitValue = initValue.caseInqList;
    
    var mdfcnButton = initValue.mdfcnButton;
    if(mdfcnButton != "Y"){
        app.lookup("btn3").visible = false;
        app.lookup("grpData").readOnly = true;    
    }

    if(voInitValue){
        var dmSearch = app.lookup("dmSearch");
        dmSearch.setValue("CASE_MNG_NO", voInitValue.CASE_MNG_NO);
        dmSearch.setValue("CASE_MNG_ODRNO", voInitValue.CASE_MNG_ODRNO);
        dmSearch.setValue("INDV_IDNTFC_NO", voInitValue.INDV_IDNTFC_NO);
        dmSearch.setValue("UNT_TASKWK_SE_CD", voInitValue.UNT_TASKWK_SE_CD);
        
        var dmUserInfo = app.lookup("dmUserInfo");
        var sxdcSeCd = "";
        if(voInitValue.SXDC_SE_CD == "M"){
            sxdcSeCd = "남";
        } else if(voInitValue.SXDC_SE_CD == "F"){
            sxdcSeCd = "여";
        }
        dmUserInfo.setValue("CASE_MNG_NO", voInitValue.CASE_MNG_NO);
        dmUserInfo.setValue("TRPR_NM", voInitValue.TRPR_NM);
        dmUserInfo.setValue("BRTH_YMD", voInitValue.BRTH_YMD);
        dmUserInfo.setValue("SXDC_SE_CD", sxdcSeCd);
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
//        util.Control.redraw(app, paCtlId);
    }
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, 'subOnload', function(pbSuccess) {
        if (pbSuccess) {
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");
            util.Control.redraw(app, 'grpData');
            var _cd = app.lookup('dmOutcomeDetail')
                .getValue("OCCP_ABILIT_STRNGT_MDSTRM_FAILR_CS_SCLAS_SE_CD");
            if(!!_cd && _cd.indexOf('99')>=0){
                app.lookup('중도탈락사유기타그룹').visible = true;
            }else{
                app.lookup('중도탈락사유기타그룹').visible = false;
            }
            fnshFailrSet(); // 수료, 중도탈락 enable
            historySet(); // 직업역량강화 과거 참여이력
        }
    });
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    app.close();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
    var cmb3 = e.control;
    var val = cmb3.value;
    var findrow = app.lookup('dsOutcomeList').findFirstRow("OUTC_SN == " + val);
    var vnRowIdx = util.Grid.getIndex(app, "grd4");
    util.Grid.setCellValue(app, "grd4", "OUTC_YMD", findrow.getValue("OUTC_YMD"));
//    util.Grid.setCellValue(app, "grd4", "FRST_REG_DT", findrow.getValue("FRST_REG_DT"));
}

/*
 * "등록하기" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var btn4 = e.control;

    var initValue = {
        "QUSTNB_MNG_NO": app.lookup("dmOutcomeDetail").getValue("BEFFAT_QUSTNB_MNG_NO"),
        "QUSTNB_TMPT_MNG_NO": app.lookup("dmOutcomeDetail").getValue("BEFFAT_QUSTNB_TMPT_MNG_NO"),
        "SRVY_RSPNS_MNG_NO" : app.lookup("dmOutcomeDetail").getValue("BEFFAT_SRVY_RSPNS_MNG_NO"),
        "CASE_MNG_NO" : app.lookup("dmSearch").getValue("CASE_MNG_NO"),
        "CASE_MNG_ODRNO" : app.lookup("dmSearch").getValue("CASE_MNG_ODRNO"),
    };

    util.Dialog.open(app, "app/drmgs/case/occpSurvshtDtlPopup", "직업역량강화 사전검사", 940, 760, function(e) {
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        if(!!returnValue && !!returnValue.getValue('SRVY_RSPNS_MNG_NO')){
            app.lookup('dmOutcomeDetail').setValue("BEFFAT_SRVY_RSPNS_MNG_NO", returnValue.getValue('SRVY_RSPNS_MNG_NO')); 
            app.lookup('dmOutcomeDetail').setValue("BEFFAT_QUSTNB_MNG_NO", returnValue.getValue('QUSTNB_MNG_NO'));
            app.lookup('dmOutcomeDetail').setValue("BEFFAT_GRDNG_SCORE", returnValue.getValue('GRDNG_SCORE'));   
            util.Control.redraw(app, "grp34");
        }   
    }, initValue);
}

/*
 * "등록하기" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e){
    var btn5 = e.control;

    var initValue = {
        "QUSTNB_MNG_NO": app.lookup("dmOutcomeDetail").getValue("AFTFCT_QUSTNB_MNG_NO"),
        "QUSTNB_TMPT_MNG_NO": app.lookup("dmOutcomeDetail").getValue("AFTFCT_QUSTNB_TMPT_MNG_NO"),
        "SRVY_RSPNS_MNG_NO" : app.lookup("dmOutcomeDetail").getValue("AFTFCT_SRVY_RSPNS_MNG_NO"),
        "CASE_MNG_NO" : app.lookup("dmSearch").getValue("CASE_MNG_NO"),
        "CASE_MNG_ODRNO" : app.lookup("dmSearch").getValue("CASE_MNG_ODRNO"),
    };

    util.Dialog.open(app, "app/drmgs/case/occpSurvshtDtlPopup", "직업역량강화 사후검사", 940, 760, function(e) {
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        if(!!returnValue && !!returnValue.getValue('SRVY_RSPNS_MNG_NO')){
            app.lookup('dmOutcomeDetail').setValue("AFTFCT_SRVY_RSPNS_MNG_NO", returnValue.getValue('SRVY_RSPNS_MNG_NO'));
            app.lookup('dmOutcomeDetail').setValue("AFTFCT_QUSTNB_MNG_NO", returnValue.getValue('QUSTNB_MNG_NO'));
            app.lookup('dmOutcomeDetail').setValue("AFTFCT_GRDNG_SCORE", returnValue.getValue('GRDNG_SCORE'));  
            util.Control.redraw(app, "grp34"); 
        } 
    }, initValue);
}

/*
 * 콤보 박스에서 change 이벤트 발생 시 호출.
 * 값이 변경 되었을때 발생하는 DOM 이벤트.
 */
function onCmbFailrCs2Change(e){
    var cmbFailrCs2 = e.control;
    app.lookup('cmbFailrCs3').value = 'none';
    app.lookup('중도탈락사유기타그룹').visible = false;
    app.lookup('txa1').value = '';
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbFailrCs3SelectionChange(e){
    var cmbFailrCs3 = e.control;
    if(cmbFailrCs3.value.indexOf('99') >= 0){
        app.lookup('중도탈락사유기타그룹').visible = true;
    }else{
        app.lookup('중도탈락사유기타그룹').visible = false;
        app.lookup('txa1').value = '';
        
    }
}
/*
 * 직업역량강화 과거참여 이력 데이터 셋팅
 */
function historySet(){
    var step = "1";
    var dmStgHis = app.lookup("dmStgHis");
    var repaYn = "N";
    for(var i = 2; i >= 4; i++){
        var tFnshYmd = "STG"+i+"_FNSH_YMD";  // 수료일자
        var tMdstrmFailrYmd = "STG"+i+"_MDSTRM_FAILR_YMD"; // 중도탈락일자
        if(dmStgHis.getValue(tFnshYmd) != "" || dmStgHis.getValue(tMdstrmFailrYmd) != ""){
            step = i;
            repaYn = "Y";
        }
    }
    dmStgHis.setValue("REPA_YN", repaYn);
    
    if(step != 1){
        app.lookup("opt20").value = step; // 단계
        var entryWaitYmd = "STG" + step + "_ENTRY_WAIT_YMD" // 시작일자
        var fnshYmd = "STG" + step + "_FNSH_YMD" // 수료일자
        var mdstrmFailrYmd = "STG" + step + "_FNSH_YMD" // 중도탈락일자
        app.lookup("dti2").value = dmStgHis.getValue(entryWaitYmd);
        app.lookup("dti3").value = dmStgHis.getValue(fnshYmd);
        app.lookup("dti4").value = dmStgHis.getValue(mdstrmFailrYmd);
        app.lookup("cmbFailrCs6").value = dmStgHis.getValue("OCCP_ABILIT_STRNGT_MDSTRM_FAILR_CS_LCLAS_SE_CD");
        app.lookup("cmbFailrCs7").value = dmStgHis.getValue("OCCP_ABILIT_STRNGT_MDSTRM_FAILR_CS_SCLAS_SE_CD");    
    }
    util.Control.redraw(app, 'grp21');
    
}

/*
 * "수료, 중도탈락일자초기화" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnClick(e){
    var btn = e.control;
    app.lookup("dmOutcomeDetail").setValue(btn.id, "");
    fnshFailrSet();
    util.Control.redraw(app, "grp24");
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDtiValueChange(e){
    var dti = e.control;
    fnshFailrSet();
    util.Control.redraw(app, "grp24");
}

/*
 * 수료일자, 중도탈락일자 enable 설정
 */
function fnshFailrSet(){
    var dmOutcomeDetail = app.lookup("dmOutcomeDetail");
    if(dmOutcomeDetail.getValue("STG2_MDSTRM_FAILR_YMD") != "" && dmOutcomeDetail.getValue("STG2_MDSTRM_FAILR_YMD") != null){ // 2단계 중도탈락
        app.lookup("STG2_FNSH_YMD_DTI").enabled = false;
        app.lookup("STG3_FNSH_YMD_DTI").enabled = false;
        app.lookup("STG4_FNSH_YMD_DTI").enabled = false;
        
        app.lookup("STG3_MDSTRM_FAILR_YMD_DTI").enabled = false;
        app.lookup("STG4_MDSTRM_FAILR_YMD_DTI").enabled = false;
        
        dmOutcomeDetail.setValue("STG2_FNSH_YMD", "");
        dmOutcomeDetail.setValue("STG3_FNSH_YMD", "");
        dmOutcomeDetail.setValue("STG4_FNSH_YMD", "");
        
        dmOutcomeDetail.setValue("STG3_MDSTRM_FAILR_YMD", "");
        dmOutcomeDetail.setValue("STG4_MDSTRM_FAILR_YMD", "");
        
        app.lookup("cmbFailrCs2").enabled = true;
        app.lookup("cmbFailrCs3").enabled = true;
        return;
    } else {
        app.lookup("STG2_FNSH_YMD_DTI").enabled = true;
        app.lookup("STG3_FNSH_YMD_DTI").enabled = true;
        app.lookup("STG4_FNSH_YMD_DTI").enabled = true;
        
        app.lookup("STG3_MDSTRM_FAILR_YMD_DTI").enabled = true;
        app.lookup("STG4_MDSTRM_FAILR_YMD_DTI").enabled = true;
    }
    
    if(dmOutcomeDetail.getValue("STG2_FNSH_YMD") != "" && dmOutcomeDetail.getValue("STG2_FNSH_YMD") != null){ // 2단계 수료
        app.lookup("STG2_MDSTRM_FAILR_YMD_DTI").enabled = false;
    } else {
        app.lookup("STG2_MDSTRM_FAILR_YMD_DTI").enabled = true;
    }
    
    if(dmOutcomeDetail.getValue("STG3_MDSTRM_FAILR_YMD") != "" && dmOutcomeDetail.getValue("STG3_MDSTRM_FAILR_YMD") != null){ // 3단계 중도탈락
        app.lookup("STG3_FNSH_YMD_DTI").enabled = false;
        app.lookup("STG4_FNSH_YMD_DTI").enabled = false;
        
        app.lookup("STG4_MDSTRM_FAILR_YMD_DTI").enabled = false;
        
        dmOutcomeDetail.setValue("STG3_FNSH_YMD", "");
        dmOutcomeDetail.setValue("STG4_FNSH_YMD", "");
        
        dmOutcomeDetail.setValue("STG4_MDSTRM_FAILR_YMD", "");
        
        app.lookup("cmbFailrCs2").enabled = true;
        app.lookup("cmbFailrCs3").enabled = true;
        return;
    } else {
        app.lookup("STG3_FNSH_YMD_DTI").enabled = true;
        app.lookup("STG4_FNSH_YMD_DTI").enabled = true;
        
        app.lookup("STG4_MDSTRM_FAILR_YMD_DTI").enabled = true;
    }
    
    if(dmOutcomeDetail.getValue("STG3_FNSH_YMD") != "" && dmOutcomeDetail.getValue("STG3_FNSH_YMD") != null){ // 3단계 수료
        app.lookup("STG3_MDSTRM_FAILR_YMD_DTI").enabled = false;
    } else {
        app.lookup("STG3_MDSTRM_FAILR_YMD_DTI").enabled = true;
    }
    
    if(dmOutcomeDetail.getValue("STG4_MDSTRM_FAILR_YMD") != "" && dmOutcomeDetail.getValue("STG4_MDSTRM_FAILR_YMD") != null){ // 4단계 중도탈락
        app.lookup("STG4_FNSH_YMD_DTI").enabled = false;
        
        dmOutcomeDetail.setValue("STG4_FNSH_YMD", "");
        
        app.lookup("cmbFailrCs2").enabled = true;
        app.lookup("cmbFailrCs3").enabled = true;
        return;
    } else {
        app.lookup("STG4_FNSH_YMD_DTI").enabled = true;
    }
    
    if(dmOutcomeDetail.getValue("STG4_FNSH_YMD") != "" && dmOutcomeDetail.getValue("STG4_FNSH_YMD") != null){ // 4단계 수료
        app.lookup("STG4_MDSTRM_FAILR_YMD_DTI").enabled = false;
    } else {
        app.lookup("STG4_MDSTRM_FAILR_YMD_DTI").enabled = true;
    }
    
    app.lookup("cmbFailrCs2").enabled = false;
    app.lookup("cmbFailrCs3").enabled = false;
    
    dmOutcomeDetail.setValue("OCCP_ABILIT_STRNGT_MDSTRM_FAILR_CS_LCLAS_SE_CD", "");
    dmOutcomeDetail.setValue("OCCP_ABILIT_STRNGT_MDSTRM_FAILR_CS_SCLAS_SE_CD", "");
    dmOutcomeDetail.setValue("OCCP_ABILIT_STRNGT_MDSTRM_FAILR_CS_ETC_CN", "");
}