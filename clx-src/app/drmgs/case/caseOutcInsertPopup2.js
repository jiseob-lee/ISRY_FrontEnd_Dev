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

//사용자 권한 시스템
var sUserNm   = util.Auth.getUserInfo(app, "USER_NM");   //종사자명
var sUserNo   = util.Auth.getUserInfo(app, "ENFSN_NO");  //종사자번호
var sInstNo   = util.Auth.getUserInfo(app, "INST_NO");   //기관번호
var sInstNm   =(util.Auth.getUserInfo(app, "AGENCY_CONTACTS").split("/"))[1];

var vsSysCode = "";

var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", "");

//오늘날짜 설정
var vsFormat    = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat);
var vsToday     = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10); // 오늘일자(YYYYMMDD)

var sCaseMngNo    = ""
var sCaseMngOdrno = "";

var instType   = util.Auth.getUserInfo(app, "INST_TYPE_SE_CD"); //기관유형
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setDtlCrud(psType) {

    try {
        if (psType == "READ") {
            util.Control.setVisible( app, false, ["btnSave", "btnRestore"] );
            util.Control.setVisible( app, true,  ["btnUpdate"] );
            util.Control.setReadOnly(app, true, ["grpData"]);            
        } else {
            util.Control.setVisible( app, true,  ["btnSave", "btnRestore"] );
            util.Control.setVisible( app, false, ["btnUpdate"] );
            util.Control.setReadOnly(app, false, ["grpData"]);
        }

        util.Control.redraw(app, "grpData");

    } catch(e) {
        console.log(e);
    }
}

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    util.DataSet.clear(app, "dsOutcomeList");
    util.DataMap.clear(app, "dmOutcomeDetail");

    //조회 서브미션 호출
    util.Submit.send(app, 'subOnload', function(pbSuccess) {
        if(pbSuccess) {
            app.lookup("cmnMultifileupload").getFiles(); //파일 목록 가져오기
            
            if(psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            setDtlCrud("READ");
            resetGrp();

            util.Control.redraw(app, 'grpData');
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    /*
    if(ValueUtil.isNull(app.lookup("dmOutcomeDetail").getValue("OUTC_YMD"))) {
        util.Msg.alert(app, "성과일자를 입력해주세요.");
        return false;
    }
    */
    var dsSEC330 = app.lookup("dsSEC330");
    var ddlnAplcnYmd = "10000000"; // 마감일자
    var ddlnYm = "";               // 마감년월
    for(var i = 0; i < dsSEC330.getRowCount(); i++){
        if(dsSEC330.getValue(i, "DDLN_APLCN_YMD") > ddlnAplcnYmd){
            ddlnAplcnYmd = dsSEC330.getValue(i, "DDLN_APLCN_YMD");
            ddlnYm = dsSEC330.getValue(i, "DDLN_YM");
        }
    }
    
    var dsOutcomeList = app.lookup("dsOutcomeList");
    for(var i = 0; i < dsOutcomeList.getRowCount(); i++){
        if(ValueUtil.isNull(dsOutcomeList.getValue(i, "OUTC_YMD"))){
            util.Msg.alert(app, "성과일자를 입력해주세요.");
            return;    
        }
        var outcDate = vdTodayDate.substring(0,7).replace("-", ""); //오늘 년월
        if(ddlnAplcnYmd == "10000000"){ // 성과 마감일자가 없음
            
        } else {
            var outcYm = dsOutcomeList.getValue(i, "OUTC_YMD").substr(0, 6); // 입력한 성과 년월
            if(outcYm > ddlnYm){ // 마감 월 이후는 입력 가능
                
            } else { // 마감 월 또는 그 이전 월
                var outcY = ddlnYm.substr(0, 4);
                var outcM = ddlnYm.substr(4, 6);
                var outcR = i+1;
                if(outcYm == ddlnYm){ // 마감 월
                    if(vsToday > ddlnAplcnYmd){ // 오늘 일자가 성과 마감일 후
                        var alertMsg = outcY + "년" + outcM + "월의 성과는 마감되었습니다.\n" + outcR + "열의 성과일자를 확인해 주세요."
                        util.Msg.alert(app, alertMsg);
                        return;
                    }
                } else { // 이전 월 
                    var alertMsg = outcY + "년" + outcM + "월 이전의 성과는 마감되었습니다.\n" + outcR + "열의 성과일자를 확인해 주세요."
                    util.Msg.alert(app, alertMsg);
                    return;
                }
            }
            
        }
        
        if(!ValueUtil.isNull(dsOutcomeList.getValue(i, "PRD_BGNG_YMD"))){
            if(dsOutcomeList.getValue(i, "PRD_BGNG_YMD") > dsOutcomeList.getValue(i, "PRD_END_YMD")){
                util.Msg.alert(app, "기간종료일자는 기간 시작일자 이후 여야 합니다.");
                return;
            }
        }
    }
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grd5")) return false;

    var cmnMultifileupload = app.lookup("cmnMultifileupload");//첨부파일
    cmnMultifileupload.send(function(){

        // 저장 서브미션 호출
        util.Submit.send(app, "subSave", function(pbSuccess){
            if(pbSuccess){
                var dsSearch = app.lookup("dsSearch");
                if(dsSearch.getRowCount() > 1){
                    app.close();
                } else {
                    doList("save");
                }
            }
        });
    });
}

function resetGrp(){

    for(var i=1; i<=20; i++){
        app.lookup('grpo' + i).visible = false;
    }
}

function showGrp(val){
    var sOutcCnLclasSeCd = val.substring(0,2);
    var sOutcCnMlsfcSeCd = val.substring(0,4);
    var sOutcCnSclasSeCd = val.substring(0,6);

    /* 학교밖 */
    if( (val == '010101') || (val == '010102') || (val == '010103') || (val == '010201') || 
        (val == '010202') || (val == '010301') || (val == '010302') || (val == '010401') ||
        (val == '010402') || (val == '010403') || (val == '010501') || (val == '010502')) {
        app.lookup('grpo1').visible = true;

    } else if((val == '010601') || (val == '010602') || (val == '010603') || (val == '010604') || 
              (val == '010605') || (val == '010606')) {
        app.lookup('grpo2').visible = true;

    } else if((val == '010701') || (val == '010702') || (val == '010703')) {
        app.lookup('grpo3').visible = true;

    } else if((val == '010801') || (val == '010802')) {        
        app.lookup('grpo4').visible = true;

    } else if((val == '010803') || (val == '010804')) {
        app.lookup('grpo5').visible = true;

    } else if((val == '020101') || (val == '020102') || (val == '020301')) {
        app.lookup('grpo6').visible = true;

    } else if((val == '020401') || (val == '020402') || (val == '020403') || (val == '020404') || 
              (val == '020405') || (val == '020406') || (val == '020407') || (val == '020408')) {
        app.lookup('grpo7').visible = true;

    } else if((val == '020201') || (val == '020202') || (val == '020203') || (val == '020204') || (val == '020205')) {
        app.lookup('grpo8').visible = true;

    } else if(val == '0301') {
        app.lookup('grpo9').visible = true;

    } else if(val == '0302') {
        app.lookup('grpo10').visible = true;

    } else if(val == '0303') {
        app.lookup('grpo11').visible = true;
        
    } else if(val == '0304') {
        app.lookup('grpo19').visible = true;
    }

    /* 쉼터,자립 */
    else if(sOutcCnLclasSeCd == '04' || sOutcCnLclasSeCd == '10') { //성과내용대분류 : 04(사회복귀), 10(취업지원)
        app.lookup('grpo12').visible = true;

    } else if(sOutcCnLclasSeCd == '05') { //성과내용대분류 : 05(창업지원)
        app.lookup('grpo13').visible = true;

    } else if(sOutcCnLclasSeCd == '06') { //성과내용대분류 : 06(자격취득)
        app.lookup('grpo8').visible = true;

    } else if(sOutcCnMlsfcSeCd == '0701') {
        app.lookup('grpo1').visible = true;

    } else if(sOutcCnMlsfcSeCd == '0702' || sOutcCnMlsfcSeCd == '0703') {
        app.lookup('grpo14').visible = true;

    } else if(sOutcCnMlsfcSeCd == '0704') {
        app.lookup('grpo15').visible = true;

    } else if(sOutcCnMlsfcSeCd == '0705') {
        app.lookup('grpo2').visible = true;

    } else if(sOutcCnMlsfcSeCd == '0706') {
        app.lookup('grpo4').visible = true;

    } else if(sOutcCnMlsfcSeCd == '0801' || sOutcCnMlsfcSeCd == '0802') {
        app.lookup('grpo20').visible = true;
        
    } else if(sOutcCnMlsfcSeCd == '0901') {
        app.lookup('grpo16').visible = true;

    } else if(sOutcCnMlsfcSeCd == '0902') {
        app.lookup('grpo17').visible = true;

    } else if(sOutcCnMlsfcSeCd == '0903') {
        app.lookup('grpo18').visible = true;
    }
}

function resetGridRow(){

    var idx = app.lookup("grd5").getSelectedRowIndex();
    var row = app.lookup("dsOutcomeList").getRowData(idx);

    for(var k in row) {
        if(!(k == 'OUTC_CN_LCLAS_SE_CD' || k == 'OUTC_CN_MLSFC_SE_CD' || k == 'OUTC_CN_SCLAS_SE_CD' ||
             k == 'DTY_SE_CD'           || k == 'OCCP_CL_SE_CD'       || k == 'OUTC_SN')) {
            app.lookup("dsOutcomeList").setValue(idx, k, '');
        }
    }
}

function setDsOutcomeRowCnt() {

    app.lookup("comGridTitle3").setAppProperty("rowCount",0);
    app.lookup("comGridTitle3").setAppProperty("rowCount", app.lookup("dsOutcomeList").getRowCount());
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){

    var voMainAppIns = app.getRootAppInstance();
    vsSysCode = voMainAppIns.lookup("cmbUserWork").value; // 부모 컨터를 값

    if(ValueUtil.isNull(untTaskwk)) {
        untTaskwk = untTaskwkSeCd;
    }

//    util.Grid.hideColumn(app, "grd5", "DTY_SE_CD");     //직무
//    util.Grid.hideColumn(app, "grd5", "OCCP_CL_SE_CD"); //직업분류구분
//
//    if(untTaskwk == "U03") {
//        util.Grid.showColumn(app, "grd5", "DTY_SE_CD");
//    } else {
//        util.Grid.showColumn(app, "grd5", "OCCP_CL_SE_CD");
//    }

    /* 2022.10.19
     *  - 임시주석 처리
     */
//    util.Auth.setBtnUseAuth(app, ["btnSave", "btn2"]);
//
//    if(instType == '1' || instType == '4'){ // 22.09.22 최두일 - 기관유형에 따른 권한
//        util.Control.setReadOnly(app, true , 'grpCont1');
//
//    } else {
//        util.Control.setReadOnly(app, false, 'grpCont1');
//    }
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    var mdfcnButton = voInitValue.mdfcnButton;
    
    if(mdfcnButton != "Y"){
        // 성과일괄등록 메뉴의 등록 권한이 있는 경우만 수정 가능
        app.lookup("btnUpdate").visible = false;
        app.lookup("grpData").readOnly = true;    
    }
    
    if(voInitValue){
        var caseInqList = voInitValue.caseInqList;
        for(var i=0; i<caseInqList.length; i++){
            var data = caseInqList[i];
            app.lookup("dsSearch").addRowData(data);
        }
    }

    // 화면 구성시 필요한 데이터 조회
    util.DataSet.clear(app, "dsOutcomeList");
    util.DataMap.clear(app, "dmOutcomeDetail");
    util.Submit.send(app, 'subOnload', function(pbSuccess) {
        if (pbSuccess) {
            app.lookup("cmnMultifileupload").getFiles(); //파일 목록 가져오기
            util.Control.redraw(app, 'grpData');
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
 * 성과내용대분류
 */
function onCmb3SelectionChange3(e){

    var cmb3 = e.control;

    var vnRowIdx = util.Grid.getIndex(app, "grd5");
    util.Grid.setCellValue(app, "grd5", "OUTC_CN_MLSFC_SE_CD", "none", vnRowIdx); //성과내용중분류
    util.Grid.setCellValue(app, "grd5", "OUTC_CN_SCLAS_SE_CD", "none", vnRowIdx); //성과내용소분류
    util.Grid.setCellValue(app, "grd5", "DTY_SE_CD"          , "none", vnRowIdx); //직무
    util.Grid.setCellValue(app, "grd5", "OCCP_CL_SE_CD"      , "none", vnRowIdx); //직업분류구분

    resetGrp();

    if(untTaskwk != "U03") {
        showGrp(cmb3.value);
    }

    resetGridRow();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 성과내용중분류
 */
function onCmb4SelectionChange(e){

    var cmb4 = e.control;

    var vnRowIdx = util.Grid.getIndex(app, "grd5");
    util.Grid.setCellValue(app, "grd5", "OUTC_CN_SCLAS_SE_CD", "none", vnRowIdx); //성과내용소분류
    util.Grid.setCellValue(app, "grd5", "DTY_SE_CD"          , "none", vnRowIdx); //직무
    util.Grid.setCellValue(app, "grd5", "OCCP_CL_SE_CD"      , "none", vnRowIdx); //직업분류구분

    resetGrp();

    if(cmb4.value == '0203'){
        util.Grid.setCellValue(app, "grd5", "OUTC_CN_SCLAS_SE_CD", "020301", vnRowIdx); //성과내용소분류
        showGrp('020301');

    } else {
        showGrp(cmb4.value);    
    }

    resetGridRow();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 성과내용소분류
 */
function onCmb5SelectionChange(e){

    var cmb5 = e.control;

    var vnRowIdx = util.Grid.getIndex(app, "grd5");    
    util.Grid.setCellValue(app, "grd5", "DTY_SE_CD"    , "none", vnRowIdx); //직무
    util.Grid.setCellValue(app, "grd5", "OCCP_CL_SE_CD", "none", vnRowIdx); //직업분류구분

    resetGrp();

    showGrp(cmb5.value);

    resetGridRow();
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 * 성과내용 선택 GRID
 */
function onGrd5SelectionChange2(e){

    var vnRowIdx = util.Grid.getIndex(app, "grd5");

    resetGrp();

    var val1 = util.Grid.getCellValue(app, "grd5", "OUTC_CN_LCLAS_SE_CD", vnRowIdx);
    if(!!val1){
        showGrp(val1);
    }

    var val2 = util.Grid.getCellValue(app, "grd5", "OUTC_CN_MLSFC_SE_CD", vnRowIdx);
    if(!!val2){
        showGrp(val2);
    }

    var val3 = util.Grid.getCellValue(app, "grd5", "OUTC_CN_SCLAS_SE_CD", vnRowIdx);
    if(!!val3){
        showGrp(val3);
    }
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd5CellClick(e){
    
    onGrd5SelectionChange2();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb9SelectionChange(e){

    var cmb9 = e.control;

    var vnRowIdx = util.Grid.getIndex(app, "grd5");

    util.Grid.setCellValue(app, "grd5", "HOUSE_KND_ETC_CN", "", vnRowIdx);

    app.lookup("grp26").redraw();
}

/*
 * "자격증선택" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){

    var btn2 = e.control;

    var vnRowIdx = util.Grid.getIndex(app, "grd5");

    var val              = "";
    var sOutcCnMlsfcSeCd = util.Grid.getCellValue(app, "grd5", "OUTC_CN_MLSFC_SE_CD", vnRowIdx);
    var sOutcCnSclasSeCd = util.Grid.getCellValue(app, "grd5", "OUTC_CN_SCLAS_SE_CD", vnRowIdx);

    var sMsgCn = "";
    if(untTaskwk == "U03") {
        sMsgCn = "성과내용소분류";
        val    = sOutcCnSclasSeCd;
    } else {
        sMsgCn = "성과내용중분류";
        val    = sOutcCnMlsfcSeCd;
    }

    if(ValueUtil.isNull(val) || val == "none") {
        util.Msg.alert(app, sMsgCn + "를 선택해 주세요.");
        return false;
    }

    if(untTaskwk == "U03") {
        var dsOutcCnS = app.lookup("dsOutcCnS");
        var nIdx = dsOutcCnS.findFirstRow("CMMNS_CD_VALUE == '" + val + "'");
        val = nIdx.getValue("ADDTNG_MNG_VALUE1");
    }

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/CertiSingle", "자격증 검색 팝업", 940, 760, function(e) {

        var dialog      = e.control;
        var returnValue = dialog.returnValue;

        if (returnValue != null) {
            util.Grid.setCellValue(app, "grd5", "MAIN_ENFC_INST_NM", returnValue.ENFC_INST_NM, vnRowIdx); //주요시행기관명
            util.Grid.setCellValue(app, "grd5", "CERTI_NM"         , returnValue.CERTI_NM    , vnRowIdx); //자격증명
            util.Grid.setCellValue(app, "grd5", "CERTI_LIST_SE_CD" , returnValue.CERTI_CD    , vnRowIdx); //자격증목록구분코드

            app.lookup("grp26").redraw();
        }
    }, {"outcCnMlsfcSeCd" : val});
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid3Delete(e){
    setDsOutcomeRowCnt();

    onGrd5SelectionChange2();    
}

function onBtn2Click2(e){

    var btn2 = e.control;

    var vnRowIdx = util.Grid.getIndex(app, "grd5");

    var val              = "";
    var sOutcCnMlsfcSeCd = util.Grid.getCellValue(app, "grd5", "OUTC_CN_MLSFC_SE_CD", vnRowIdx);
    var sOutcCnSclasSeCd = util.Grid.getCellValue(app, "grd5", "OUTC_CN_SCLAS_SE_CD", vnRowIdx);

    var sMsgCn = "";
    if(untTaskwk == "U03") {
        sMsgCn = "성과내용소분류";
        val    = sOutcCnSclasSeCd;
    } else {
        sMsgCn = "성과내용중분류";
        val    = sOutcCnMlsfcSeCd;
    }

    if(ValueUtil.isNull(val) || val == "none") {
        util.Msg.alert(app, sMsgCn + "를 선택해 주세요.");
        return false;
    }

    if(untTaskwk == "U03") {
        var dsOutcCnS = app.lookup("dsOutcCnS");
        var nIdx = dsOutcCnS.findFirstRow("CMMNS_CD_VALUE == '" + val + "'");
        val = nIdx.getValue("ADDTNG_MNG_VALUE1");
    }

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/CertiSingle", "자격증 검색 팝업", 940, 760, function(e) {

        var dialog      = e.control;
        var returnValue = dialog.returnValue;

        if (returnValue != null) {
            util.Grid.setCellValue(app, "grd5", "MAIN_ENFC_INST_NM", returnValue.ENFC_INST_NM, vnRowIdx); //주요시행기관명
            util.Grid.setCellValue(app, "grd5", "CERTI_NM"         , returnValue.CERTI_NM    , vnRowIdx); //자격증명
            util.Grid.setCellValue(app, "grd5", "CERTI_LIST_SE_CD" , returnValue.CERTI_CD    , vnRowIdx); //자격증목록구분코드

            app.lookup("grp26").redraw();
        }
    }, {"outcCnMlsfcSeCd" : val});
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid3BeforeDelete(e){
    var comBtnGrid3 = e.control;
    
    var grd5 = app.lookup("grd5");
    var dsOutcomeList = app.lookup("dsOutcomeList");
    var sRow = grd5.getSelectedIndices();
    var voRowState = util.Grid.getRowState(app, "grd5", sRow[0]); // 현재 선택한 로우의 상태값
    if(voRowState != 2){
        // delete 이벤트 막기처리
        util.Msg.alert(app, "기존에 저장된 성과는 삭제할 수 없습니다.");
        e.preventDefault();
    }
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    try {
        setDtlCrud("UPDATE");

    } catch(ie) {
        console.log(ie);
    }
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    try {
        setDtlCrud("READ");

    } catch(ie) {
        console.log(ie);
    }
}
