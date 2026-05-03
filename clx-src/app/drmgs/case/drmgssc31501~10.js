/************************************************
 * @파일명 : drmgssc31501~10.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 6. 2. 오후 3:06:46
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 222-06-03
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

var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK")      .replace(",", "").replace(",", "");
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", "");

//오늘날짜 설정
var vsFormat    = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat);
var vsToday     = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10); // 오늘일자(YYYYMMDD)

var sCaseMngNo    = ""
var sCaseMngOdrno = "";

var sTrprInfoNo   = "";
var sIndvIdntfcNo = "";

var sDdlnCrtrYmd  = null;
var sDdlnYm       = null;

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	//조회 서브미션 호출
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess) {
		    app.lookup("cmnMultifileupload").getFiles(); //파일 목록 가져오기		    

		    setDsOutcomeRowCnt();

		    var objDs = app.lookup("dsCaseMngDdlnCrtrInfo");
            if(objDs.getRowCount() > 0) {
                sDdlnCrtrYmd = objDs.getValue(0, "DDLN_CRTR_YMD"); //마감기준일자
                sDdlnYm      = objDs.getValue(0, "DDLN_YM");       //마감년월
            }

			if(psStatus == "save") {
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			} else {
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}

			resetGrp();

			util.Control.redraw(app, 'grpData');
		}
	});
}

/**
 * 화면 호출시 
 * @param {any} case_mng_no
 * @param {any} case_mng_odrno
 */
function callList(case_mng_no, case_mng_odrno){

    sCaseMngNo    = case_mng_no;
    sCaseMngOdrno = case_mng_odrno;

    app.getHostAppInstance().getAllDataControls().forEach(function(ctrl) {
        if(ctrl.type == "dataset") {
            if(ctrl.id == "dsDetailInfo") {
                sTrprInfoNo   = ctrl.getValue(0, "TRPR_INFO_NO");   //대상자정보번호
                sIndvIdntfcNo = ctrl.getValue(0, "INDV_IDNTFC_NO"); //개인식별번호
            }
        }
    });

    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO"     , case_mng_no);
    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO"  , case_mng_odrno);
    util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD", untTaskwk);

    util.Submit.send(app, 'subOnload', function(pbSuccess) {
        if (pbSuccess) {
            app.lookup("cmnMultifileupload").getFiles(); //파일 목록 가져오기

            setDsOutcomeRowCnt();

            var objDs = app.lookup("dsCaseMngDdlnCrtrInfo");
            if(objDs.getRowCount() > 0) {
                sDdlnCrtrYmd = objDs.getValue(0, "DDLN_CRTR_YMD"); //마감기준일자
                sDdlnYm      = objDs.getValue(0, "DDLN_YM");       //마감년월
            }

            var dsOutcomeDetail = app.lookup("dsOutcomeDetail");
            if(dsOutcomeDetail.getRowCount() == 0) {
                dsOutcomeDetail.insertRow(0);
            }

            if(untTaskwk == 'U03'){
                historySet();    
            }

            util.Control.redraw(app, 'grpData');
        }
    });

    var msCrudType = app.getHostAppInstance().getAppProperty("msCrudType");

    setDtlStts(msCrudType);    
}
exports.callList = callList;

function doSave(){

    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grd5")) return false;

    for(var i=0; i<util.Grid.getRowCount(app, "grd5"); i++) {

        //1.월마감 체크
        var sOutcYmd = util.Grid.getCellValue(app, "grd5", "OUTC_YMD", i);
        var nRowType = util.Grid.getRowState(app, "grd5", i);

        var bCheckVal = true;

        var sMsg = "성과내용 목록의 " + (i+1) + "번째 데이터에서";

        if(!ValueUtil.isNull(sDdlnCrtrYmd)) {

            if(nRowType == cpr.data.tabledata.RowState.INSERTED ||
               nRowType == cpr.data.tabledata.RowState.UPDATED  ||
               nRowType == cpr.data.tabledata.RowState.DELETED) {

                //1.1.마감기준일자 vs 당일 비교
                if(sDdlnCrtrYmd > vsToday) {
                    if(sOutcYmd.substring(0,6) < sDdlnYm) {
                        bCheckVal = false;
                    }
                } else {
                    if(sOutcYmd.substring(0,6) <= sDdlnYm) {
                        bCheckVal = false;
                    }
                }
    
                if(!bCheckVal) {
                    if(nRowType == cpr.data.tabledata.RowState.DELETED) {
                        util.Msg.alert(app, sMsg +  " 월마감이 완료되어 삭제가 불가능합니다.");
                    } else{
                        util.Msg.alert(app, sMsg +  " 마감년월[" + sDdlnYm + "]의 마감기준일자[" + sDdlnCrtrYmd + "]를 확인 후 성과일자를 입력해 주세요.");
                    }
                    return false;
                }
            }
        }
        var sPrdBgngYmd = util.Grid.getCellValue(app, "grd5", "PRD_BGNG_YMD", i);
        var sPrdEndYmd = util.Grid.getCellValue(app, "grd5", "PRD_END_YMD", i);
        if(!ValueUtil.isNull(sPrdBgngYmd)){
            if(sPrdBgngYmd > sPrdEndYmd){
                util.Msg.alert(app, "성과별 상세내용의 기간종료일자는\n기간 시작일자 이후 여야 합니다.");
                return false;
            }
        }
    }

    var comList = AppUtil.getComponentList(app, "grpFreeForm", "grid");
    for(var i=0; i<comList.length; i++) {
        var comObj = comList[i];

        var sId      = comObj.id;
        var objDs    = comObj.dataSet;
        var nRowCnt  = objDs.getRowCount();                
        var arrColNm = objDs.getColumnNames();

        for(var j=0; j<nRowCnt; j++) {
            for(var k=0; k<arrColNm.length; k++) {
                var nCellIdx = comObj.getCellIndex(arrColNm[k]);
                if(nCellIdx > -1) {
                    var dtlCol = comObj.detail.getColumn(nCellIdx);
                    if(dtlCol != null) {
                        var objCtrl = dtlCol.control;
                        if(objCtrl != null) {
                            var bVisible  = objCtrl.visible;
                            var bEnabled  = objCtrl.enabled;
                            var bReadOnly = objCtrl.readOnly;

//                            if(objCtrl.type == "combobox" && bVisible && bEnabled && !bReadOnly) {
                            if(objCtrl.type == "combobox") {
                                var sHeadText = util.Grid.getHeaderColumnText(app, sId, arrColNm[k]);
                                var sColText  = comObj.getCellText(j, nCellIdx);
                                if(!ValueUtil.isNull(sColText)) {
                                    if(sColText.indexOf("[삭제]") > -1 || sColText.indexOf("[미지원]") > -1) {
                                        util.Msg.alert(app, "삭제 또는 미지원 코드가 선택되어 있습니다.\n" + sHeadText + " 항목을(를) 확인해 주세요.");
                                        return false;
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }        
    }

    var cmnMultifileupload = app.lookup("cmnMultifileupload"); //첨부파일
    cmnMultifileupload.send(function(){

        // 저장 서브미션 호출
        util.Submit.send(app, "subSave", function(pbSuccess){
            if(pbSuccess){
                util.Msg.alert(app, "저장 되었습니다.");
                doList("save");

                if(app.getHostAppInstance().hasAppMethod("setStepNocs")) {
                    app.getHostAppInstance().callAppMethod("setStepNocs");
                }
                if(app.getHostAppInstance().hasAppMethod("setDtlCrud")) {
                    app.getHostAppInstance().callAppMethod("setDtlCrud", "READ");                            
                }
            }
        });
    });

    return true;
}
exports.doSave = doSave;

//'자격증선택'버튼  활성화 이벤트
function setDtlStts(msCrudType){

    if(msCrudType == "READ") {
        util.Control.setEnable(app, false, ["btn2"]);
    } else if(msCrudType == "UPDATE") {
        util.Control.setEnable(app, true , ["btn2"]);
    }
}
exports.setDtlStts = setDtlStts;

//화면 하단 '취소'버튼 클릭시 DS를 REVERT처리
function setRevert(){

    app.lookup("dsOutcomeList")  .revert();
    app.lookup("dsProgrmList")   .revert();
    app.lookup("dsOccpOutList")  .revert();
    app.lookup("dsOutcomeDetail").revert();

    setDsOutcomeRowCnt();

//    app.lookup("cmnMultifileupload").removeAllFiles();

}
exports.setRevert = setRevert;

function resetGrp() {
    
    for(var i=1; i<=20; i++) {
        app.lookup('grpo' + i).visible = false;
    }
}

function showGrp(val) {

    var sOutcCnLclasSeCd = val.substring(0,2);
    var sOutcCnMlsfcSeCd = val.substring(0,4);
    var sOutcCnSclasSeCd = val.substring(0,6);

    /* 학교밖 */
    if((val == '010101') || (val == '010102') || (val == '010103') || (val == '010201') || 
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

    } else if((val == '020101') || (val == '020102') || (val == '0203')) {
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

function clearRowData(nIdx) {

    var objDs = app.lookup("dsOutcomeList");

    for(var i=0; i<objDs.getColumnNames().length; i++) {
        var sColName = objDs.getColumnNames()[i];

        if(sColName != "CASE_MNG_NO"   && sColName != "CASE_MNG_ODRNO" && sColName != "OUTC_SN" && sColName != "UNT_TASKWK_SE_CD" && 
//           sColName != "DTY_SE_CD"    && sColName != "OCCP_CL_SE_CD"  && sColName != "USE_YN"  && sColName != "FRST_REG_DT" &&
           sColName != "OCCP_CL_SE_CD" && sColName != "FRST_REG_DT"    && sColName != "USE_YN" &&
           sColName != "TRPR_INFO_NO" && sColName != "INDV_IDNTFC_NO" &&
           sColName != "OUTC_CN_LCLAS_SE_CD" && sColName != "OUTC_CN_MLSFC_SE_CD" && sColName != "OUTC_CN_SCLAS_SE_CD") {
            objDs.setValue(nIdx, sColName, "");
        }
    }
}

/*
 * 20221008:강화영
 * 직업역량강화 과거참여 이력 데이터 셋팅 
 */
function historySet() {

    var step   = "1";
    var repaYn = "N";

    var dmStgHis = app.lookup("dmStgHis");

    for(var i=2; i>=4; i++) {
        var tFnshYmd        = "STG"+i+"_FNSH_YMD";         // 수료일자
        var tMdstrmFailrYmd = "STG"+i+"_MDSTRM_FAILR_YMD"; // 중도탈락일자

        if(dmStgHis.getValue(tFnshYmd) != "" || dmStgHis.getValue(tMdstrmFailrYmd) != ""){
            step   = i;
            repaYn = "Y";
        }
    }

    dmStgHis.setValue("REPA_YN", repaYn);
    app.lookup('dsOutcomeDetail').setValue(0, "REPA_YN", repaYn);

    if(step != 1) {
        app.lookup("opt20").value = step; // 단계

        var entryWaitYmd   = "STG" + step + "_ENTRY_WAIT_YMD" // 시작일자
        var fnshYmd        = "STG" + step + "_FNSH_YMD"       // 수료일자
        var mdstrmFailrYmd = "STG" + step + "_FNSH_YMD"       // 중도탈락일자

        app.lookup("dti15").value = dmStgHis.getValue(entryWaitYmd);
        app.lookup("dti16").value = dmStgHis.getValue(fnshYmd);
        app.lookup("dti17").value = dmStgHis.getValue(mdstrmFailrYmd);

        app.lookup("cmbFailrCs4").value = dmStgHis.getValue("OCCP_ABILIT_STRNGT_MDSTRM_FAILR_CS_LCLAS_SE_CD");
        app.lookup("cmbFailrCs5").value = dmStgHis.getValue("OCCP_ABILIT_STRNGT_MDSTRM_FAILR_CS_SCLAS_SE_CD");    
    }

//    util.Control.redraw(app, 'grp1');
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

    util.Control.setVisible(app, false, ["grp1"] );

    if(untTaskwk == "U03") {
//        util.Grid.showColumn(app, "grd5", "DTY_SE_CD");
        util.Control.setVisible(app, true, ["grp1"] );
    } else {
//        util.Grid.showColumn(app, "grd5", "OCCP_CL_SE_CD");
    }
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

    clearRowData(vnRowIdx);

    util.Control.redraw(app, "grpFreeForm");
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

    if(!ValueUtil.isNull(cmb4.value) && cmb4.value != "none") {
        showGrp(cmb4.value);
    }

    var sOutcCnLclasSeCd = cmb4.value.substring(0,2);

    clearRowData(vnRowIdx);

    util.Control.redraw(app, "grpFreeForm");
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
    
    if(!ValueUtil.isNull(cmb5.value) && cmb5.value != "none") {
        showGrp(cmb5.value);    
    }

    var sOutcCnLclasSeCd = cmb5.value.substring(0,2);
    var sOutcCnMlsfcSeCd = cmb5.value.substring(0,4);

    clearRowData(vnRowIdx);

    util.Control.redraw(app, "grpFreeForm");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 주거지원.주택지원.주택종류
 * 
 */
function onCmb9SelectionChange(e){

    var cmb9 = e.control;

    var vnRowIdx = util.Grid.getIndex(app, "grd5");

    util.Grid.setCellValue(app, "grd5", "HOUSE_KND_ETC_CN", "", vnRowIdx);

    app.lookup("grp26").redraw();
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 행추가
 */
function onComBtnGrid3Insert(e){

    var comBtnGrid3 = e.control;

    var vnRowIdx = util.Grid.getIndex(app, "grd5");

    util.Grid.setCellValue(app, "grd5", "CASE_MNG_NO"     , sCaseMngNo   , vnRowIdx);
    util.Grid.setCellValue(app, "grd5", "CASE_MNG_ODRNO"  , sCaseMngOdrno, vnRowIdx);
    util.Grid.setCellValue(app, "grd5", "UNT_TASKWK_SE_CD", untTaskwk    , vnRowIdx);
    util.Grid.setCellValue(app, "grd5", "USE_YN"          , "Y"          , vnRowIdx);
    util.Grid.setCellValue(app, "grd5", "FRST_REG_DT"     , vsToday      , vnRowIdx);
    util.Grid.setCellValue(app, "grd5", "TRPR_INFO_NO"    , sTrprInfoNo  , vnRowIdx);
    util.Grid.setCellValue(app, "grd5", "INDV_IDNTFC_NO"  , sIndvIdntfcNo, vnRowIdx);

    setDsOutcomeRowCnt();
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid3Delete(e){
    
    setDsOutcomeRowCnt();

    onGrd5SelectionChange2();
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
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
 * "자격증선택" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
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
 * "등록하기" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    
    var btn1 = e.control;
    
    var initValue = { "QUSTNB_MNG_NO"     : app.lookup("dsOutcomeDetail").getValue(0, "BEFFAT_QUSTNB_MNG_NO"),
                      "QUSTNB_TMPT_MNG_NO": app.lookup("dsOutcomeDetail").getValue(0, "BEFFAT_QUSTNB_TMPT_MNG_NO"),
                      "SRVY_RSPNS_MNG_NO" : app.lookup("dsOutcomeDetail").getValue(0, "BEFFAT_SRVY_RSPNS_MNG_NO"),
                      "CASE_MNG_NO"       : app.lookup("dmSearch").getValue("CASE_MNG_NO"),
                      "CASE_MNG_ODRNO"    : app.lookup("dmSearch").getValue("CASE_MNG_ODRNO")
                    };

    util.Dialog.open(app, "app/drmgs/case/occpSurvshtDtlPopup", "직업역량강화 사전검사", 940, 760, function(e) {

        var dialog      = e.control;
        var returnValue = dialog.returnValue;
        if(!!returnValue && !!returnValue.getValue('SRVY_RSPNS_MNG_NO')){
            app.lookup('dsOutcomeDetail').setValue(0, "BEFFAT_SRVY_RSPNS_MNG_NO", returnValue.getValue('SRVY_RSPNS_MNG_NO')); 
            app.lookup('dsOutcomeDetail').setValue(0, "BEFFAT_QUSTNB_MNG_NO"    , returnValue.getValue('QUSTNB_MNG_NO'));
            app.lookup('dsOutcomeDetail').setValue(0, "BEFFAT_GRDNG_SCORE"      , returnValue.getValue('GRDNG_SCORE'));
               
            util.Control.redraw(app, "grp15");
        }        
    }, initValue);
}

/*
 * "등록하기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    
    var btn2 = e.control;
    
    var initValue = { "QUSTNB_MNG_NO"     : app.lookup("dsOutcomeDetail").getValue(0, "AFTFCT_QUSTNB_MNG_NO"),
                      "QUSTNB_TMPT_MNG_NO": app.lookup("dsOutcomeDetail").getValue(0, "AFTFCT_QUSTNB_TMPT_MNG_NO"),
                      "SRVY_RSPNS_MNG_NO" : app.lookup("dsOutcomeDetail").getValue(0, "AFTFCT_SRVY_RSPNS_MNG_NO"),
                      "CASE_MNG_NO"       : app.lookup("dmSearch").getValue("CASE_MNG_NO"),
                      "CASE_MNG_ODRNO"    : app.lookup("dmSearch").getValue("CASE_MNG_ODRNO")
                    };

    util.Dialog.open(app, "app/drmgs/case/occpSurvshtDtlPopup", "직업역량강화 사후검사", 940, 760, function(e) {

        var dialog      = e.control;
        var returnValue = dialog.returnValue;

        if(!!returnValue && !!returnValue.getValue('SRVY_RSPNS_MNG_NO')){
            app.lookup('dsOutcomeDetail').setValue(0, "AFTFCT_SRVY_RSPNS_MNG_NO", returnValue.getValue('SRVY_RSPNS_MNG_NO'));
            app.lookup('dsOutcomeDetail').setValue(0, "AFTFCT_QUSTNB_MNG_NO"    , returnValue.getValue('QUSTNB_MNG_NO'));
            app.lookup('dsOutcomeDetail').setValue(0, "AFTFCT_GRDNG_SCORE"      , returnValue.getValue('GRDNG_SCORE'));

            util.Control.redraw(app, "grp15"); 
        }      
    }, initValue);
}

function onCmb1SelectionChange(e){

    var cmb3 = e.control;

    var findRow  = app.lookup('dsOutcomeList').findFirstRow("OUTC_SN == '" + cmb3.value + "'");
    var vnRowIdx = util.Grid.getIndex(app, "grd2");

    util.Grid.setCellValue(app, "grd2", "OUTC_YMD", findRow.getValue("OUTC_YMD"));
//    util.Grid.setCellValue(app, "grd2", "FRST_REG_DT", findrow.getValue("FRST_REG_DT"));
}

/*
 * 데이트 인풋에서 before-value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onDtiBeforeValueChange(e){

    var dti = e.control;

    var bCheckVal = true;
    var sNewDate  = e.newValue;

    if(!ValueUtil.isNull(sNewDate)) {
        if(!ValueUtil.isNull(sDdlnCrtrYmd)) {

            //1.마감기준일자 vs 당일 비교
            if(sDdlnCrtrYmd > vsToday) {
                if(sNewDate.substring(0,6) < sDdlnYm) {
                    bCheckVal = false;
                }
            } else {
                if(sNewDate.substring(0,6) <= sDdlnYm) {
                    bCheckVal = false;
                }
            }
    
            if(!bCheckVal) {
                util.Msg.alert(app, "마감년월[" + sDdlnYm + "]의 마감기준일자[" + sDdlnCrtrYmd + "]를 확인 후 성과일자를 입력해 주세요.");
                return false;
            }
        }
    }
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid3BeforeDelete(e){

    var comBtnGrid3 = e.control;

    var nIdx = util.Grid.getIndex(app, "grd5");

    var bCheckVal = true;
    var sOutcYmd  = util.Grid.getCellValue(app, "grd5", "OUTC_YMD", nIdx); //성과일자

    if(!ValueUtil.isNull(sOutcYmd)) {
        if(!ValueUtil.isNull(sDdlnCrtrYmd)) {

            //1.마감기준일자 vs 당일 비교
            if(sDdlnCrtrYmd > vsToday) {
                if(sOutcYmd.substring(0,6) < sDdlnYm) {
                    bCheckVal = false;
                }
            } else {
                if(sOutcYmd.substring(0,6) <= sDdlnYm) {
                    bCheckVal = false;
                }
            }
    
            if(util.Grid.getRowState(app, "grd5", nIdx) != cpr.data.tabledata.RowState.INSERTED) {
                if(!bCheckVal) {
                    util.Msg.alert(app, "월마감이 완료되어 삭제가 불가능합니다.");
                    return false;
                }
            }
        }
    }
}
