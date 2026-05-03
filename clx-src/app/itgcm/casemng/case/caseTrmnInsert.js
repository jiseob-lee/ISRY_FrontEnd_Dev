/************************************************
 * @파일명 : caseTrmnInsert.js
 * @프로그램명 :  
 * @작성자 : Lee.Jun.Yeong
 * @작성일자: 2022. 4. 29. 오전 11:17:45
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 

var util = createCommonUtil();

var sUserNm =  util.Auth.getUserInfo(app, "USER_NM");   //종사자명
var sUserNo =  util.Auth.getUserInfo(app, "ENFSN_NO");  //종사자번호
var sInstNo =  util.Auth.getUserInfo(app, "INST_NO");   //기관번호
var sInstNm = (util.Auth.getUserInfo(app, "AGENCY_CONTACTS").split("/"))[1];

var maTabGrpId   = ["grpCaseTrmnAply", "grpCaseTrmnSrng"];
var vsFormat     = app.getAppProperty("format");
var vdTodayDate  = moment().format(vsFormat);
var vsToday      = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10); // 오늘일자(YYYYMMDD)

var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK")      .replace(",", "").replace(",", "");
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", "");

var vsAppId      = null;
var vcEmbDefInfo = null;

var sCaseMngNo    = null;
var sCaseMngOdrno = null;
var sCaseBgngYmd  = null;
var sCaseBgngHr   = null;

var sDdlnCrtrYmd  = null;
var sDdlnYm       = null;

var sMsCrudType   = "READ";

//=================================================================================
// [Function]
//=================================================================================     

function setUrl(poData){

    vcEmbDefInfo = app.lookup("embapp4");
    vcEmbDefInfo.visible = true;
    vsAppId = poData;

    cpr.core.App.load(poData, function(loadedApp){
        if(loadedApp){
            vcEmbDefInfo.app = loadedApp;
        }
    });
}
exports.setUrl = setUrl;

function callList(poData1, poData2){

    var voMainAppIns = app.getRootAppInstance();
    var vsSysCode = voMainAppIns.lookup("cmbUserWork").value; // 부모 컨터를 값
    
    if(ValueUtil.isNull(untTaskwk)) {
        untTaskwk = untTaskwkSeCd;
    }

    sCaseMngNo    = poData1;
    sCaseMngOdrno = poData2;
    callDetailList();
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if(pbSuccess) {
            util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO"     , poData1);
            util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO"  , poData2);
            util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD", untTaskwk);    

            util.DataSet.clear(app, "dsCaseTrmnList");
            util.DataSet.clear(app, "dsCaseTrmnAply");
            util.DataSet.clear(app, "dsCaseTrmnSrng");    
            util.DataSet.clear(app, "dsCaseTrmn");

            doList();
        }
    });
}
exports.callList = callList;

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {

    util.DataSet.clear(app, "dsCaseTrmnList");
    util.DataSet.clear(app, "dsCaseTrmnAply");
    util.DataSet.clear(app, "dsCaseTrmnSrng");
    util.DataSet.clear(app, "dsCaseTrmn");

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {

            var objDs = app.lookup("dsCaseMngDdlnCrtrInfo");
            if(objDs.getRowCount() > 0) {
                sDdlnCrtrYmd = objDs.getValue(0, "DDLN_CRTR_YMD"); //마감기준일자
                sDdlnYm      = objDs.getValue(0, "DDLN_YM");       //마감년월
            }
//            console.log("마감기준일자 : " + sDdlnCrtrYmd);
//            console.log("마감년월 : " + sDdlnYm);

            //setDsCaseTrmnRowCnt();

            var sTrprInfoNo = null;

            //대상자기본정보 사례종료일자 셋팅
            app.getHostAppInstance().getAllDataControls().forEach(function(ctrl) {
                if(ctrl.type == "dataset") {
                    if(ctrl.id == "dsDetailInfo") {
                        if(app.lookup("dsCaseTrmnList").getRowCount() > 0) {
                            ctrl.setValue(0, "CASE_TRMN_YMD"        , app.lookup("dsCaseTrmnList").getValue(0, "CASE_TRMN_YMD"));
                            ctrl.setValue(0, "CASE_TRMN_HR"         , app.lookup("dsCaseTrmnList").getValue(0, "CASE_TRMN_HR"));
                            ctrl.setValue(0, "CASE_PRGRS_STTS_SE_CD", app.lookup("dsCaseTrmnList").getValue(0, "CASE_PRGRS_STTS_SE_CD"));
                            ctrl.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
                        }

                        sTrprInfoNo  = ctrl.getValue(0, "TRPR_INFO_NO");
                        sCaseBgngYmd = ctrl.getValue(0, "CASE_BGNG_YMD");
                        sCaseBgngHr  = ctrl.getValue(0, "CASE_BGNG_HR");
                    }
                }
            });

            var rowCnt = util.DataSet.getRowCount(app, "dsCaseTrmnList");

            if(0 < rowCnt) {
                var aplyDt = util.DataSet.getValue(app, "dsCaseTrmnList", 0, "TRMN_APLY_YMD");
                var mngYn  = util.DataSet.getValue(app, "dsCaseTrmnList", 0, "AFTFCT_MNG_YN");
                var stts   = util.DataSet.getValue(app, "dsCaseTrmnList", 0, "CASE_PRGRS_STTS_SE_CD");

                var sCaseTrmnNo1 = app.lookup("dsCaseTrmnList").getConditionalMax("TRMN_SRNG_RESULT_SE_CD == '01'", "CASE_TRMN_NO");
                var sCaseTrmnNo2 = app.lookup("dsCaseTrmnList").getConditionalMax("TRMN_SRNG_RESULT_SE_CD == '02' || TRMN_SRNG_RESULT_SE_CD == '03'", "CASE_TRMN_NO");

                app.lookup("dsCaseTrmnList").copyToDataSet(app.lookup("dsCaseTrmnAply")  , "TRMN_SRNG_RESULT_SE_CD == '01' && CASE_TRMN_NO == '" + sCaseTrmnNo1 + "'");
                app.lookup("dsCaseTrmnList").copyToDataSet(app.lookup("dsCaseTrmnSrng")  , "(TRMN_SRNG_RESULT_SE_CD == '02' || TRMN_SRNG_RESULT_SE_CD == '03') && CASE_TRMN_NO == '" + sCaseTrmnNo2 + "'");

                //사례진행상태구분코드(12:종결신청)
                if(stts != "12" && cpr.utils.Util.toNumber(stts) >= 4) {
                    util.Tab.setSelectedTabItemById(app, "fldCaseTrmn", "2");

                    util.Control.setReadOnly(app, true , maTabGrpId);
                    util.Control.setReadOnly(app, true , "embapp4");
                } 
                //사례진행상태구분코드(03:서비스실행)
                else if(stts == "03") {
                    util.Tab.setSelectedTabItemById(app, "fldCaseTrmn", "1");

                    util.Control.setReadOnly(app, true , maTabGrpId);
                    util.Control.setReadOnly(app, false, maTabGrpId[0]);

                    //종결신청
                    var vTrmnDs = app.lookup("dsCaseTrmnAply");
                    if(vTrmnDs.getRowCount() == 0) vTrmnDs.addRow();                    
                    util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "TRMN_SRNG_RESULT_SE_CD", "01");
                    util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "REJDGE_TKCG_YN"        , "N");     //재심사담당여부
                    util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "TRMN_SRNG_TKCG_YN"     , "N");     //종결심사담당여부
                    util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "AFTFCT_MNG_YN"         , "Y");     //사후관리여부
                    util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "TRMN_APLY_YMD"         , vsToday); //종결신청일자
                    util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "TRMN_SRNG_YMD"         , "");      //종결심사일자
                    util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "PIC_NM_ENCPT"          , sUserNm); //종사자명
                    util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "PIC_NO"                , sUserNo); //종사자번호 
                    util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "PIC_INST_NO"           , sInstNo); //기관번호
                    util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "PIC_INST_NM"           , sInstNm); //기관명

                    if(ValueUtil.isNull(util.DataSet.getValue(app, "dsCaseTrmnAply", 0, "TRPR_INFO_NO"))) {
                        util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "TRPR_INFO_NO", sTrprInfoNo);
                    }

                    app.lookup("cmnMultifileupload").getFiles();
                }
                //사례진행상태구분코드(12:종결신청)
                else if(stts == "12") {
                    util.Tab.setSelectedTabItemById(app, "fldCaseTrmn", "2");

                    util.Control.setReadOnly(app, true , maTabGrpId);
                    util.Control.setReadOnly(app, false, [maTabGrpId[1]]);

                    //종결처리
                    vTrmnDs = app.lookup("dsCaseTrmnSrng");
                    if(vTrmnDs.getRowCount() == 0) vTrmnDs.addRow();
                    util.DataSet.setValue(app, "dsCaseTrmnSrng", 0, "TRMN_SRNG_TKCG_YN", "Y");     //재심사담당여부
                    util.DataSet.setValue(app, "dsCaseTrmnSrng", 0, "REJDGE_TKCG_YN"   , "N");     //종결심사담당여부
                    util.DataSet.setValue(app, "dsCaseTrmnSrng", 0, "TRMN_APLY_YMD"    , aplyDt);  //종결신청일자
                    util.DataSet.setValue(app, "dsCaseTrmnSrng", 0, "TRMN_SRNG_YMD"    , vsToday); //종결심사일자
                    util.DataSet.setValue(app, "dsCaseTrmnSrng", 0, "AFTFCT_MNG_YN"    , mngYn);   //사후관리여부
                    util.DataSet.setValue(app, "dsCaseTrmnSrng", 0, "PIC_NM_ENCPT"     , sUserNm); //종사자명
                    util.DataSet.setValue(app, "dsCaseTrmnSrng", 0, "PIC_NO"           , sUserNo); //종사자번호 
                    util.DataSet.setValue(app, "dsCaseTrmnSrng", 0, "PIC_INST_NO"      , sInstNo); //기관번호
                    util.DataSet.setValue(app, "dsCaseTrmnSrng", 0, "PIC_INST_NM"      , sInstNm); //기관명
                    
                    if(ValueUtil.isNull(util.DataSet.getValue(app, "dsCaseTrmnSrng", 0, "TRPR_INFO_NO"))) {
                        util.DataSet.setValue(app, "dsCaseTrmnSrng", 0, "TRPR_INFO_NO", sTrprInfoNo);
                    }
                }
            } else {
                util.Tab.setSelectedTabItemById(app, "fldCaseTrmn", "1");

                util.Control.setReadOnly(app, true , maTabGrpId);
                util.Control.setReadOnly(app, false, maTabGrpId[0]);

                var vTrmnDs = app.lookup("dsCaseTrmnAply");
                if(vTrmnDs.getRowCount() == 0) vTrmnDs.addRow();
                util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "TRMN_SRNG_RESULT_SE_CD", "01");
                util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "REJDGE_TKCG_YN"        , "N");     //재심사담당여부
                util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "TRMN_SRNG_TKCG_YN"     , "N");     //종결심사담당여부
                util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "AFTFCT_MNG_YN"         , "Y");     //사후관리여부
                util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "TRMN_APLY_YMD"         , vsToday);
                util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "PIC_NM_ENCPT"          , sUserNm); //종사자명
                util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "PIC_NO"                , sUserNo); //종사자번호 
                util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "PIC_INST_NO"           , sInstNo); //기관번호
                util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "PIC_INST_NM"           , sInstNm); //기관명

                if(ValueUtil.isNull(util.DataSet.getValue(app, "dsCaseTrmnAply", 0, "TRPR_INFO_NO"))) {
                    util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "TRPR_INFO_NO", sTrprInfoNo);
                }
            }            

            //onCmb3SelectionChange();

            if(untTaskwk == "U07"){
                if(app.lookup("dsCaseTrmnAply").getValue(0, "MIND_MDCINE_DSCSN_CN") == null || app.lookup("dsCaseTrmnAply").getValue(0, "MIND_MDCINE_DSCSN_CN") == ""){
                    app.lookup("cmnAutoHeightTextarea2").value = "관찰평가 : \n\n사례관리 개입 : \n\n개입효과 : "            
                }
            }
            
            //재조회시 서브화면 재조회 이벤트
            callDetailList();
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            var cmb1 = app.lookup("cmb1");
            var cmb3 = app.lookup("cmb3");
            var dsTrmnCsSeCd = app.lookup("dsTrmnCsSeCd");
            if(ValueUtil.isNull(cmb1.value)){
                dsTrmnCsSeCd.setFilter("CMMNS_CD_VALUE == ''");
            } else if(cmb1.value == "12"){ // 사례취소
                dsTrmnCsSeCd.setFilter("ADDTNG_MNG_VALUE1 == 'Y'");
            } else { // 종결
                dsTrmnCsSeCd.clearFilter();
            }
            
            var sDrctInptYn = util.DataSet.getCondValue(app, "dsTrmnCsSeCd", "CMMNS_CD_VALUE == '" + cmb3.value + "'", "ADDTNG_MNG_VALUE1"); //직접입력여부
            if(sDrctInptYn == "Y") {
                util.Control.setReadOnly(app, false, "ipb7");
            } else {
                util.Control.setReadOnly(app, true, "ipb7");
            }
            
            util.Control.redraw(app, "grp58");
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(untTaskwkSeCd, caseMngNo, caseMngOdrNo) {

    var vnSeltTabId = util.Tab.getSelectedId(app, "fldCaseTrmn");
    var embapp4 = app.lookup("embapp4").getEmbeddedAppInstance();
    var drmgsTrmn = false;  // 학업중단숙려제
    var resultEndYmd = "";
    var dscsnResult = "";
    var endAftrSprt = "";
    var endAftrDtl  = "";
    if(untTaskwkSeCd == "U03"){ // 학교밖
        resultEndYmd = embapp4.lookup("dsOutcomeDetail").getValue(0, "RESULT_END_YMD");
        dscsnResult = embapp4.lookup("dsOutcomeDetail").getValue(0, "SCHULW_DSCNTC_CNSDRA_TRGT_DSCSN_RESULT_SE_CD");
        endAftrSprt = embapp4.lookup("dsOutcomeDetail").getValue(0, "SCHULW_DSCNTC_CNSDRA_TRGT_END_AFTR_SPRT_SE_CD");
        endAftrDtl  = embapp4.lookup("dsOutcomeDetail").getValue(0, "SCHULW_DSCNTC_CNSDRA_TRGT_END_AFTR_DTL_CN");
        if(!ValueUtil.isNull(resultEndYmd) || !ValueUtil.isNull(dscsnResult) ||
           !ValueUtil.isNull(endAftrSprt) || !ValueUtil.isNull(endAftrDtl)){
            if(ValueUtil.isNull(resultEndYmd)){
                util.Msg.alert(app, "학업중단숙려제의 결과종료일자를 입력해주세요.");
                return false;
            }
            if(ValueUtil.isNull(dscsnResult)){
                util.Msg.alert(app, "학업중단숙려제의 상담결과를 선택해주세요.");
                return false;    
            }
            if(ValueUtil.isNull(endAftrSprt)){
                util.Msg.alert(app, "학업중단숙려제의 종료이후지원을 선택해주세요.");
                return false;    
            }
            drmgsTrmn = true;   // 학업중단숙려제 데이터 있음
        }    
    }
    if(drmgsTrmn){
        util.Msg.confirm(app, "학업중단숙려제를 저장 하시겠습니까?\n확인을 선택하시면 학업중단숙려제만 저장 됩니다.\n취소를 선택하시면 종결상세정보도 저장 됩니다.", null, function(){
            var submission  = app.lookup("subTrmnSave");
            submission.action = "/isry/drmgs/cases/drmgsCaseTrmnDetailSave.do";
            util.DataSet.setValue(app, "dsCaseTrmn", 0, "CASE_MNG_NO"   , caseMngNo);    //사례관리번호
            util.DataSet.setValue(app, "dsCaseTrmn", 0, "CASE_MNG_ODRNO", caseMngOdrNo); //사례관리차수
            if(vsAppId != null) {
                //업무영역 출력화면에서 데이터셋 추출하여 서브미션에 Add
                vcEmbDefInfo.getEmbeddedAppInstance().getAllDataControls().forEach(function(ctrl) {
                    if(ctrl.type == "dataset") {
                        submission.addRequestData(ctrl, "all");
                    }
                });
            }
            util.Submit.send(app, "subTrmnSave", function(pbSuccess) {
                if (pbSuccess) {
                    util.Msg.notify(app, "INF-M000", "학업중단숙려제가 저장 되었습니다.");
                    if(app.getHostAppInstance().hasAppMethod("setStepNocs")) {
                        app.getHostAppInstance().callAppMethod("setStepNocs");                            
                    }
                    if(app.getHostAppInstance().hasAppMethod("setDtlCrud")) {
                        app.getHostAppInstance().callAppMethod("setDtlCrud", "READ");                            
                    }
                }
            });
        }, function(){
            // 취소 선택 시
            mainTrmnSave(vnSeltTabId, untTaskwkSeCd, caseMngNo, caseMngOdrNo);    
        });
    } else {
        mainTrmnSave(vnSeltTabId, untTaskwkSeCd, caseMngNo, caseMngOdrNo);
    }
    
}
exports.doSave = doSave;

function mainTrmnSave(vnSeltTabId, untTaskwkSeCd, caseMngNo, caseMngOdrNo){
    //종결신청
    if(vnSeltTabId == "1") {
        util.DataSet.copyToDataSet(app, "dsCaseTrmnAply", "dsCaseTrmn");
        if (!util.validate(app, "grp6")) return false;

        // 미지원/삭제 코드 선택 확인
        var bFlag = true;
        var sMsg  = "";

        var comList = AppUtil.getComponentList(app, "grpCaseTrmnAply", "combobox");
        for(var i=0; i<comList.length; i++) {
            var comObj = comList[i];

            var sText       = comObj.text;
            var sFiledLabel = comObj.fieldLabel;

            if(comObj.visible && comObj.enabled && !comObj.readonly) {
                if(sText.indexOf('[삭제]') > -1 || sText.indexOf('[미지원]') > -1) {
                    bFlag = false;

                    if(ValueUtil.isNull(sMsg)) {
                        sMsg = "삭제 또는 미지원 코드가 선택되어 있습니다.\n" + sFiledLabel + "을(를) 확인해 주세요.";
                    } else {
                        sMsg = sMsg + "\n" + sFiledLabel + "을(를) 확인해 주세요.";
                    }
                }
            }
        }

        if(!bFlag) {
            util.Msg.alert(app, sMsg);
            return false;
        }
    }
    //종결처리
    else if(vnSeltTabId == "2") {
        util.DataSet.copyToDataSet(app, "dsCaseTrmnSrng", "dsCaseTrmn");
        if (!util.validate(app, "grp7")) return false;

        var sTrmnSrngResultSeCd = util.DataSet.getValue(app, "dsCaseTrmn", 0, "TRMN_SRNG_RESULT_SE_CD");
        var sCaseTrmnYmd        = util.DataSet.getValue(app, "dsCaseTrmn", 0, "CASE_TRMN_YMD");

        if(sTrmnSrngResultSeCd == "02") {
            if(cpr.utils.Util.toNumber(sCaseBgngYmd) > cpr.utils.Util.toNumber(sCaseTrmnYmd)) {
                util.Msg.alert(app, "사례종결일자가 사례시작일자보다 빠를수 없습니다.");
                app.lookup("dti6").focus();
                return false;
            } else {                
                var bCheckVal = true;

                if(!ValueUtil.isNull(sDdlnCrtrYmd)) {
                    //1.마감기준일자 vs 당일 비교
                    if(sDdlnCrtrYmd > vsToday) {
                        if(sCaseTrmnYmd.substring(0,6) < sDdlnYm) {
                            bCheckVal = false;
                        }
                    } else {
                        if(sCaseTrmnYmd.substring(0,6) <= sDdlnYm) {
                            bCheckVal = false;
                        }
                    }
                    if(!bCheckVal) {
                        util.Msg.alert(app, "마감년월[" + sDdlnYm + "]의 마감기준일자[" + sDdlnCrtrYmd + "]를 확인 후 사례종결일자를 설정해 주시기 바랍니다.");
                        return false;
                    }
                }
            }
        }
    }

//    if (!util.validate(app, "grpData")) return false;

    //업무별 화면 내부로직은 스크립트에서 자체처리 하시면 됩니다.
    //1.업무영역 출력화면 유효성체크
    if(vcEmbDefInfo.hasAppMethod("chkVal")){
        if(!vcEmbDefInfo.callAppMethod("chkVal", "Y")) return false;
    }

    var confirmMsg = "";
    //사후관리여부 체크
    var sAftfctMngYn = app.lookup("dsCaseTrmn").getValue(0, "AFTFCT_MNG_YN");
    var trmnSrngResultSeCd = app.lookup("dsCaseTrmnSrng").getValue(0, "TRMN_SRNG_RESULT_SE_CD"); // 승인여부
    var stts   = util.DataSet.getValue(app, "dsCaseTrmnList", 0, "CASE_PRGRS_STTS_SE_CD");
    if(stts == "12" && trmnSrngResultSeCd == "03"){ // 종결신청 && 미승인
        confirmMsg = "미승인 처리 하시겠습니까?";
    } else if(trmnSrngResultSeCd == "02"){ // 승인
        if(sAftfctMngYn == "N"){
            confirmMsg = "※ 사후관리 미선택시 대상자의 사례관리가 종결 됩니다.\n";    
        }
        if(vnSeltTabId == "2") { // 종결 처리
            if(untTaskwk == "U04"){ // 청소년쉼터
                confirmMsg += "※ 자립지원수당 대상여부 확인 하셨나요?\n";
                confirmMsg += "자립지원수당 대상여부는 업무지원-증명서발급-신규발급\n";
                confirmMsg += "-청소년쉼터 입소기간 확인서(자립지원수당 신청용)를\n";
                confirmMsg += "이용하여 확인하실 수 있습니다.\n";
                confirmMsg += "대상인 경우 즉시 신청하시기 바랍니다.\n";   
            }
            confirmMsg += "종결처리 하시겠습니까?";
        }
    }
    
    
    if(confirmMsg != ""){
        util.Msg.confirm(app, confirmMsg, null,
            function() {    //저장진행
                confirmTrmmCallback(vnSeltTabId, caseMngNo, caseMngOdrNo);
            }, // 저장실행
            function() {    //저장취소
                return false;
            }, "저장확인"
        );
    } else {
        confirmTrmmCallback(vnSeltTabId, caseMngNo, caseMngOdrNo);
    }
}

function confirmTrmmCallback(vnSeltTabId, caseMngNo, caseMngOdrNo){
    if(vnSeltTabId == "1") {
        //첨부파일 저장 실행
        var objMultifileupload = app.lookup("cmnMultifileupload");//첨부파일
        objMultifileupload.send(function(){
            var sAtfino = "";
            if(objMultifileupload.getFileList().length > 0) {
                sAtfino = app.lookup("dsCaseTrmnAply").getValue(0, "ATFINO");
                app.lookup("dsCaseTrmn").setValue(0, "ATFINO", sAtfino);
            }
            callSave(untTaskwk, caseMngNo, caseMngOdrNo, vnSeltTabId);
        });
    } else {
        callSave(untTaskwk, caseMngNo, caseMngOdrNo, vnSeltTabId);
    }
    return true;
}

//화면 하단 '취소'버튼 클릭시 DS를 REVERT처리
function setRevert(){

    app.lookup("dsCaseTrmnList")  .revert();

//    app.lookup("dsCaseTrmn")      .revert();
//    app.lookup("dsCaseTrmnAply")  .revert();
//    app.lookup("dsCaseTrmnSrng")  .revert();

    //setDsCaseTrmnRowCnt();

    if(vcEmbDefInfo == null) {
        vcEmbDefInfo = app.lookup("embapp4");
    }

    if(vcEmbDefInfo.getEmbeddedAppInstance() != null) {
        vcEmbDefInfo.getEmbeddedAppInstance().getAllDataControls().forEach(function(ctrl) {
            if(ctrl.type == "dataset") {
                ctrl.revert();
            }
        });
    }
}
exports.setRevert = setRevert;

function setDtlStts(msCrudType) {

    sMsCrudType = msCrudType;

    if(msCrudType == "UPDATE") {
        try {
            var vnSeltTabId = util.Tab.getSelectedId(app, "fldCaseTrmn");
            if(vnSeltTabId == "1") {

                /* 2022.11.28
                 *  - 종결구분,종결사유코드가 한건이면 자동 선택이 되도록 구성 
                 */
                //1.종결구분
                if(util.DataSet.getRowCount(app, "dsTrmnSeCd") == 1) {
                    app.lookup("cmb1").selectItem(0);
                }

                //2.종결사유
                if(util.DataSet.getRowCount(app, "dsTrmnCsSeCd") == 1) {
                    app.lookup("cmb3").selectItem(1);
                }

//                app.lookup("grpData").redraw();

                util.Control.setFocus(app, "dti2");

            } else if(vnSeltTabId == "2") {
                util.Control.setFocus(app, "dti6");
            }    
        } catch(e) {
            console.log(e);
        }
    }

    if(vcEmbDefInfo == null) {
        vcEmbDefInfo = app.lookup("embapp4");
    }

    if(vcEmbDefInfo.hasAppMethod("setDtlStts")) { vcEmbDefInfo.callAppMethod("setDtlStts", msCrudType);}
}
exports.setDtlStts = setDtlStts;

function callDetailList() {

    console.log("callDetailList.sCaseMngNo=[" + sCaseMngNo + "]", "sCaseMngOdrno=[" + sCaseMngOdrno + "]");

    if(!ValueUtil.isNull(sCaseMngNo) && !ValueUtil.isNull(sCaseMngOdrno)) {
        if(vcEmbDefInfo == null) {
            vcEmbDefInfo = app.lookup("embapp4");
        }

        if(vcEmbDefInfo.hasAppMethod("callList")){
            console.log("callList_callDetailList.sCaseMngNo=[" + sCaseMngNo + "]", "sCaseMngOdrno=[" + sCaseMngOdrno + "]");
            vcEmbDefInfo.callAppMethod("callList", sCaseMngNo, sCaseMngOdrno);      
        }
    }
}

function callSave(untTaskwkSeCd, caseMngNo, caseMngOdrNo, vnSeltTabId) {

    var submission  = app.lookup("subTrmnSave");

    //단위업무_ACTION_URL 조회
    util.DataMap.setValue(app, "dmUrlParam", "CMMNS_CD"    , "UNT_TASKWK_ACTION_URL");
    util.DataMap.setValue(app, "dmUrlParam", "TASKWK_SE_CD", untTaskwkSeCd);
    util.DataMap.setValue(app, "dmUrlParam", "STEP"        , "05");

    util.Submit.send(app, "subUrl", function(pbSuccess) {
        if (pbSuccess) {
            var sPageUrl = null;

            for(var i=0; i< util.DataSet.getRowCount(app, "dsUrlList"); i++){
                sPageUrl = util.DataSet.getValue(app, "dsUrlList", i, "PAGE_URL");
            }

            if (!(ValueUtil.isNull(sPageUrl) || sPageUrl == 0)){
                submission.action = sPageUrl;
            } else {
                submission.action = "/isry/itgcm/casemng/caseunity/processCaseTrmnDetail.do";
            }

            util.DataSet.setValue(app, "dsCaseTrmn", 0, "CASE_MNG_NO"   , caseMngNo);    //사례관리번호
            util.DataSet.setValue(app, "dsCaseTrmn", 0, "CASE_MNG_ODRNO", caseMngOdrNo); //사례관리차수

            if(vsAppId != null) {
                //업무영역 출력화면에서 데이터셋 추출하여 서브미션에 Add
                vcEmbDefInfo.getEmbeddedAppInstance().getAllDataControls().forEach(function(ctrl) {
                    if(ctrl.type == "dataset") {
                        submission.addRequestData(ctrl, "all");
                    }
                });
            }
            var readOnly = "";
            if(vnSeltTabId == 2){
                readOnly = "READ_ONLY";
            } else {
                readOnly = "READ";
            }
            util.Submit.send(app, "subTrmnSave", function(pbSuccess) {
                if (pbSuccess) {
                    if(!(ValueUtil.isNull(sPageUrl) || sPageUrl == 0)) {
                        submission.action = "/isry/itgcm/casemng/caseunity/processCaseTrmnDetail.do";

                        util.Submit.send(app, "subTrmnSave", function(pbSuccess) {
                            if(pbSuccess) {
                                util.Msg.alert(app, "저장 되었습니다.");
                                doList("save");

                                if(app.getHostAppInstance().hasAppMethod("setStepNocs")) {
                                    app.getHostAppInstance().callAppMethod("setStepNocs");                            
                                }
                                if(app.getHostAppInstance().hasAppMethod("setDtlCrud")) {
                                    app.getHostAppInstance().callAppMethod("setDtlCrud", readOnly);                            
                                }
                            } else {
                                util.Msg.alert(app, "업무공통 영역 저장 실패.");
                            }
                        });
                    } else {
                        util.Msg.alert(app, "저장 되었습니다.");
                        doList("save");

                        if(app.getHostAppInstance().hasAppMethod("setStepNocs")) {
                            app.getHostAppInstance().callAppMethod("setStepNocs");                            
                        }
                        if(app.getHostAppInstance().hasAppMethod("setDtlCrud")) {
                            app.getHostAppInstance().callAppMethod("setDtlCrud", readOnly);                            
                        }
                    }
                } else {
                    util.Msg.alert(app, "단위업무 영역 저장 실패.");
                }
            });
        }
    });
}

function setDsCaseTrmnRowCnt() {

    app.lookup("comGridTitle13").setAppProperty("rowCount",0);
    app.lookup("comGridTitle13").setAppProperty("rowCount", app.lookup("dsCaseTrmnList").getRowCount());
}

//=================================================================================
// [Control Event Function]
//=================================================================================
/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){

    var grpFormLot = app.lookup("grp6").getLayout();

    if(untTaskwk == "U07") {
        grpFormLot.setRowVisible(2, true);
        app.lookup("opt9").value = "관찰평가, \n사례관리 개입 및\n개입효과"
        app.lookup("opt13").value = "담당자의견\n(종합소견)"
    } else {
        grpFormLot.setRowVisible(2, false);
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 * 종결신청 종사자(담당자)검색
 */
function onComSearchInput1Search(e){
    
    var dsCaseTrmnList = app.lookup("dsCaseTrmnList");
    var nRowCnt        = dsCaseTrmnList.getRowCount();

    var sCasePrgrsSttsSeCd = "";
    if(nRowCnt > 0) {
        sCasePrgrsSttsSeCd = dsCaseTrmnList.getValue(0, "CASE_PRGRS_STTS_SE_CD");
    }

    if(sMsCrudType != "READ" && (nRowCnt == 0 || sCasePrgrsSttsSeCd == "03")) {

        util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {

            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                //리턴값 설정
                util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "PIC_NO"      , voReturnVal.getValue("MEMBER_NO")); //종사자번호(MEMBER_NO)
                util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "PIC_NM_ENCPT", voReturnVal.getValue("FLNM"));      //종사자명(FLNM_ENCPT)
                util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "PIC_INST_NO" , voReturnVal.getValue("INST_NO"));   //기관번호(INST_NO)
                util.DataSet.setValue(app, "dsCaseTrmnAply", 0, "PIC_INST_NM" , voReturnVal.getValue("INST_NM"));   //기관명(INST_NM)

                util.Control.redraw(app, "grpCaseTrmnAply");
            }
        });
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 * 종결처리 종사자(담당자)검색
 */
function onComSearchInput2Search(e){
    
    var dsCaseTrmnList = app.lookup("dsCaseTrmnList");
    var nRowCnt        = dsCaseTrmnList.getRowCount();

    var sCasePrgrsSttsSeCd = "";
    if(nRowCnt > 0) {
        sCasePrgrsSttsSeCd = dsCaseTrmnList.getValue(0, "CASE_PRGRS_STTS_SE_CD");
    }

    if(sMsCrudType != "READ" && sCasePrgrsSttsSeCd == "12") {

        util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {

            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                //리턴값 설정
                util.DataSet.setValue(app, "dsCaseTrmnSrng", 0, "PIC_NO"      , voReturnVal.getValue("MEMBER_NO")); //종사자번호(MEMBER_NO)
                util.DataSet.setValue(app, "dsCaseTrmnSrng", 0, "PIC_NM_ENCPT", voReturnVal.getValue("FLNM"));      //종사자명(FLNM_ENCPT)
                util.DataSet.setValue(app, "dsCaseTrmnSrng", 0, "PIC_INST_NO" , voReturnVal.getValue("INST_NO"));   //기관번호(INST_NO)
                util.DataSet.setValue(app, "dsCaseTrmnSrng", 0, "PIC_INST_NM" , voReturnVal.getValue("INST_NM"));   //기관명(INST_NM)

                util.Control.redraw(app, "grpCaseTrmnSrng");
            }
        });
    }
}

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onFldCaseTrmnSelectionChange(e){

    var fldCaseTrmn = e.control;

    var vnSeltTabId = util.Tab.getSelectedId(app, "fldCaseTrmn");
    if(vnSeltTabId == "1") {
        app.lookup("cmnMultifileupload").getFiles();
    }

    util.Control.redraw(app, "fldCaseTrmn");
}

/*
 * 임베디드 앱에서 app-ready 이벤트 발생 시 호출.
 * 임베디드 앱의 인스턴스와 관련 자원이 준비되는 시점에 디스패치되는 이벤트.
 */
function onEmbapp4AppReady(e){

    var embapp4 = e.control;

    //등록Step 상세호출화면 이벤트
    //callDetailList();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 종결신청_종결사유
 */
function onCmb3SelectionChange(e){

    var sttsVal = app.lookup("cmb3").value;

    util.Control.setValue(app, "ipb7", "");

    var sDrctInptYn = util.DataSet.getCondValue(app, "dsTrmnCsSeCd", "CMMNS_CD_VALUE == '" + sttsVal + "'", "ADDTNG_MNG_VALUE1"); //직접입력여부
    if(sDrctInptYn == "Y") {
        util.Control.setReadOnly(app, false, "ipb7");
        util.Control.setUserAttr(app, "ipb7", "required", "Y");        
        util.Control.setFocus(app, "ipb7");
    } else {
        util.Control.setReadOnly(app, true , "ipb7");
        util.Control.setUserAttr(app, "ipb7", "required", "N");        
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb2SelectionChange(e){

    util.Control.reset(app, "dti6");
    util.Control.reset(app, "dti1");

    var sVal = app.lookup("rdb2").value;
    if(sVal == "02") {
        app.lookup("dti6").userAttr({"required" : "Y"});        

        app.lookup("dti6").value = vsToday;

    } else {
        app.lookup("dti6").userAttr({"required" : ""});
    }
}

/*
 * 데이트 인풋에서 before-value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onDti6BeforeValueChange(e){

    var dti6  = e.control;

    var sDate     = e.newValue;
    var bCheckVal = true;

    var sVal = app.lookup("rdb2").value;
    if(sVal != "02") {
        return;
    }

    if(!ValueUtil.isNull(sDdlnCrtrYmd)) {

        //1.마감기준일자 vs 당일 비교
        if(sDdlnCrtrYmd > vsToday) {
            if(sDate.substring(0,6) < sDdlnYm) {
                bCheckVal = false;
            }
        } else {
            if(sDate.substring(0,6) <= sDdlnYm) {
                bCheckVal = false;
            }
        }

        if(!bCheckVal) {
            util.Msg.alert(app, "마감년월[" + sDdlnYm + "]의 마감기준일자[" + sDdlnCrtrYmd + "]를 확인 후 사례종결일자를 설정해 주시기 바랍니다.");
            return false;
        }
    }
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
/*
function onGrd14SelectionChange(e){
    var grd14 = e.control;
    
    console.log("dsCaseTrmnList = ", app.lookup("dsCaseTrmnList").getRowDataRanged());
    var grd14 = e.control;

    var nSelIdx = util.Grid.getIndex(app, "grd14");
    var srng    = util.DataSet.getValue(app, "dsCaseTrmnList", nSelIdx, "TRMN_SRNG_RESULT_SE_CD");

//    var dsCaseTrmnList = app.lookup("dsCaseTrmnList");    
//    util.DataMap.clear(app, "dmSearch"); // 상세정보

    if (srng == "01"){
        util.Tab.setSelectedTabItemById(app, "fldCaseTrmn", 1);
    }
    else if (srng == "02" || srng == "03") {
        util.Tab.setSelectedTabItemById(app, "fldCaseTrmn", 2);
    }
    
    util.Control.redraw(app, "fldCaseTrmn");
       
}
*/

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd14RowDblclick(e){
    var grd14 = e.control;
    var dsCaseTrmnList = app.lookup("dsCaseTrmnList");
    var vnRowData = grd14.getSelectedRow().getRowData();
    var initValue = {"data" : vnRowData, "UNT_TASKWK_SE_CD" : untTaskwk};
    var popTitle = "";
    var height;
    var trmnSrngResultSeCd = vnRowData["TRMN_SRNG_RESULT_SE_CD"];
    
    if(trmnSrngResultSeCd == "01"){
        popTitle = "종결신청 상세정보";
        if(untTaskwk == "U07"){
            height = 700;    
        } else {
            height = 600;
        }
    } else {
        popTitle = "종결처리 상세정보";
        height = 300;
    }
    

    util.Dialog.open(app, "app/itgcm/casemng/case/trmnDetailPop", popTitle, 1200, height, function(e) {

    }, initValue);

}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
    var cmb1 = app.lookup("cmb1");
    var dsTrmnCsSeCd = app.lookup("dsTrmnCsSeCd");
    app.lookup("cmb3").value = "";
    app.lookup("ipb7").value = "";
    util.Control.setReadOnly(app, true , "ipb7");
    if(cmb1.value == "12"){ // 사례취소
        dsTrmnCsSeCd.setFilter("ADDTNG_MNG_VALUE1 == 'Y'");
    } else {
        dsTrmnCsSeCd.clearFilter();
    }
}
