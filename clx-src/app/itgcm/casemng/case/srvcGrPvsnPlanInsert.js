/************************************************
 * @파일명 : itgcm10041.js
 * @프로그램명 :  
 * @작성자 : Song.Young.Il
 * @작성일자: 2022. 2. 7. 오후 5:46:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.8.10. Cha.Yoon.Hee 디자인 수정]
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//사용자 권한 시스템
var userInfo  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");
var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");

//날짜설정
var vsFormat    = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat);                                                         // 오늘일자
var vsToday     = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10); // 오늘일자(YYYYMMDD)

var sUserNm =  util.Auth.getUserInfo(app, "USER_NM");   //종사자명
var sUserNo =  util.Auth.getUserInfo(app, "ENFSN_NO");  //종사자번호
var sInstNo =  util.Auth.getUserInfo(app, "INST_NO");   //기관번호
var sInstNm = util.Auth.getUserInfo(app, "INST_NM");

var msCrudType  = "READ"; // step에 따른 탭 상태

var sPvPlanNo = ""; //서비스제공계획번호
var sResrceNo = ""; //자원번호

var sProgListInqSe = ""; //프로그램목록조회 구분

var rtnVal;

var sSrvcExcnBizChcPsbltyYn = "N"; //서비스실행사업선택가능여부

//=================================================================================
// [Function]
//=================================================================================
/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setDtlCrud(psType) {

    if (psType == "READ") {

        util.Control.setReadOnly(app, true , ["grpData"]);
        util.Control.setReadOnly(app, true , ["grpCaseTrprList"]);
        util.Control.setVisible (app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible (app, true , ["btnUpdate", "btnDelete"]);

        util.Control.setEnable  (app, false, ["btnCallPlanHstr"]);

        app.lookup("dsCaseTrprList").clearFilter();

        msCrudType = "READ";

    } else {
        
        if (psType == "CREATE") {
            app.lookup("dsCaseTrprList").clear();
            app.lookup("dsProgramList") .clear();
            app.lookup("dsDetailInfo")  .clear();

            app.lookup("dsDetailInfo").insertRow(0);
            app.lookup("dsDetailInfo").setValue(0, "PIC_NO"                     , sUserNo);
            app.lookup("dsDetailInfo").setValue(0, "PIC_NM"                     , sUserNm);
            app.lookup("dsDetailInfo").setValue(0, "TKCG_INST_NO"               , sInstNo);
            app.lookup("dsDetailInfo").setValue(0, "TKCG_INST_NM"               , sInstNm);
            app.lookup("dsDetailInfo").setValue(0, "TKCG_INST_NM"               , sInstNm);
            app.lookup("dsDetailInfo").setValue(0, "SRVC_EXCN_BIZ_CHC_PSBLTY_YN", sSrvcExcnBizChcPsbltyYn);
            app.lookup("dsDetailInfo").setValue(0, "SRVC_GR_PVSN_YN"            , "Y");

            app.lookup("dtiPlanFndngYmd").value = vsToday;
            
            msCrudType = "CREATE";

        } else if (psType == "UPDATE") {            
            msCrudType = "UPDATE";
        }

        util.Control.setReadOnly(app, false, ["grpData"]);
        util.Control.setReadOnly(app, false, ["grpCaseTrprList"]);
        util.Control.setVisible (app, true , ["btnSave", "btnRestore"]);
        util.Control.setVisible (app, false, ["btnUpdate", "btnDelete"]);

        util.Control.setEnable  (app, true , ["btnCallPlanHstr"]);
    }

    util.Control.redraw(app, "grpData");
    util.Control.redraw(app, "grpCaseTrprList");
}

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
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }

            sResrceNo = app.lookup("dsDetailInfo").getValue(0, "RESRCE_NO"); //자원번호

            //사례대상자조회 서브미션 호출
            app.lookup("dsCaseTrprList").clear();
            util.Submit.send(app, "subCaseTrprList", function(pbSuccess){
                setDsCaseTrprRowCnt();
            });
            
            sProgListInqSe = "2";
            onCmbPlanServiceTypeSelectionChange();

            util.Control.redraw(app, "grpData");
        }
    });
}

function setSrvcExcnBizView() {

    //console.log("sSrvcExcnBizChcPsbltyYn : " + sSrvcExcnBizChcPsbltyYn);

    util.Control.setVisible(app, false, "opt2");
    util.Control.setVisible(app, false, "comSearchInput2");

    if(sSrvcExcnBizChcPsbltyYn == "Y") {
        util.Control.setVisible(app, true, "opt2");
        util.Control.setVisible(app, true, "comSearchInput2");
    }
}

function caseTrprList(sSrvcExcnBizNo) {

    var dmBizNoCaseTrpr = app.lookup("dmBizNoCaseTrpr");
    var dsDetailInfo = app.lookup("dsDetailInfo");
    dmBizNoCaseTrpr.clear();
    dmBizNoCaseTrpr.setValue("UNT_TASKWK_SE_CD", untTaskwk);      //단위업무구분코드
    dmBizNoCaseTrpr.setValue("SRVC_EXCN_BIZ_NO", sSrvcExcnBizNo); //서비스실행사업번호
    dmBizNoCaseTrpr.setValue("INST_NO", dsDetailInfo.getValue(0,'TKCG_INST_NO')); //주담당자기관번호

    //서비스실행사업번호 기준 사례대상자 조회 서브미션 호출
    util.Submit.send(app, "subBizNoCaseTrprList", function(pbSuccess) {
        if(pbSuccess) {
            app.lookup("dsCaseTrprList").clear();
            app.lookup("dsBizNoCaseTrprList").copyToDataSet(app.lookup("dsCaseTrprList"));

            var sOrgResrceNo = app.lookup("dsDetailInfo").getValue(0, "ORG_RESRCE_NO");
            var sResrceNo    = app.lookup("dsDetailInfo").getValue(0, "RESRCE_NO");

            for(var i=0; i<app.lookup("dsCaseTrprList").getRowCount(); i++) {
                if(!ValueUtil.isNull(sOrgResrceNo) && sResrceNo != sOrgResrceNo) {
                    app.lookup("dsCaseTrprList").setValue(i, "SRVC_PVSN_PLAN_NO", "");
                } else {
                    app.lookup("dsCaseTrprList").setValue(i, "SRVC_PVSN_PLAN_NO", app.lookup("dsDetailInfo").getValue(0, "SRVC_PVSN_PLAN_NO"));
                }
                app.lookup("dsCaseTrprList").setValue(i, "RESRCE_NO", app.lookup("dsDetailInfo").getValue(0, "RESRCE_NO"));
            }

            setDsCaseTrprRowCnt();

            util.Control.redraw(app, "grpCaseTrprList");                        
        }
    });
}

function setDsCaseTrprRowCnt() {

    app.lookup("comGridTitle1").setAppProperty("rowCount", 0);
    app.lookup("comGridTitle1").setAppProperty("rowCount", app.lookup("dsCaseTrprList").getRowCount());
}

function setDsProgramRowCnt() {

    app.lookup("comGridTitle20").setAppProperty("rowCount", 0);
    app.lookup("comGridTitle20").setAppProperty("rowCount", app.lookup("dsProgramList").getRowCount());
}

//=================================================================================
// [Control Event Function]
//=================================================================================
/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnLoad", function(pbSuccess){
        if(pbSuccess){

            //서비스사업실행선택가능여부 셋팅
            var dsUntTaskwkSeCd = app.lookup("dsUntTaskwkSeCd");
            var iRowData        = dsUntTaskwkSeCd.findFirstRow("CMMNS_CD_VALUE == '" + untTaskwk + "'");

            var rIdx = -1;
            if(iRowData != null) {
                rIdx = iRowData.getIndex();
            }

            sSrvcExcnBizChcPsbltyYn = dsUntTaskwkSeCd.getValue(rIdx, "ADDTNG_MNG_VALUE3"); //서비스사업실행선택가능여부
            if(app.lookup("dsDetailInfo").getRowCount() > 0) {
                app.lookup("dsDetailInfo").setValue(0, "SRVC_EXCN_BIZ_CHC_PSBLTY_YN", sSrvcExcnBizChcPsbltyYn);
            }

            setSrvcExcnBizView();

            util.Control.redraw(app, "grpData");
        }
    });

    app.lookup("ipbResrceNm").focus();
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e){

    if (e.property == "type") {
        if (e.newValue == "READ") {
            setDtlCrud("READ");
        } else if (e.newValue == "CREATE") {
            setDtlCrud("CREATE");
        }
    } else if (e.property == "data") {
        app.lookup("dmParam").build(e.newValue);
        app.lookup("dmParam").setValue("UNT_TASKWK_SE_CD", untTaskwk);
        sPvPlanNo = app.lookup("dmParam").getValue("SRVC_PVSN_PLAN_NO"); //서비스제공계획번호

        doList();

    } else if(e.property == "rtnVal") {
        if(e.newValue) {
            rtnVal = e.newValue;
        }
    }
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 대상자 목록 행추가
 */
function onComGridBtn2Insert(e){

    var selIdx = app.lookup("grdCaseTrprList").getSelectedRowIndex();
    
    var orgResrceNo = app.lookup("dsDetailInfo").getValue(0, "ORG_RESRCE_NO");
    var resrceNo    = app.lookup("dsDetailInfo").getValue(0, "RESRCE_NO");

    if(orgResrceNo != resrceNo) {
        app.lookup("dsCaseTrprList").setValue(selIdx, "SRVC_PVSN_PLAN_NO", "");        //서비스제공계획번호
    } else {
        app.lookup("dsCaseTrprList").setValue(selIdx, "SRVC_PVSN_PLAN_NO", sPvPlanNo); //서비스제공계획번호
    }

    app.lookup("dsCaseTrprList").setValue(selIdx, "RESRCE_NO", sResrceNo);             //자원번호

    setDsCaseTrprRowCnt();
}

/*
 * 사용자 정의 컨트롤에서 restore 이벤트 발생 시 호출.
 * 취소 클릭 이벤트
 * 대상자 목록 취소
 */
function onComGridBtn2Restore(e){

    //사례대상자목록 취소버튼 이벤트(마지막 저장시점으로 변경)
    var vcGrdList = app.lookup("grdCaseTrprList");

    if (util.Grid.isModified(app, "grdCaseTrprList", "CRM", function() {
        // 확인 동작
        vcGrdList.dataSet.revert();

        // 데이터를 복원하고 취소, 목록 등 기능처리
        setDsCaseTrprRowCnt();

    }, function() {
        // 취소 동작
    })) return false;
    else {
        setDsCaseTrprRowCnt();
    }
}

/*
 * "개인정보" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){

    var btn3 = e.control;

    var detailUrl    = "app/itgcm/bizcmmns/popup/trprInqInsertPop";
    var detailTtile  = "대상자 정보"
    var type         = "CREATE";  // 화면속성 설정 
    var voInitValue  = {"type" : type};

    util.Dialog.open(app, detailUrl, detailTtile, 1200, 1000, function(e){

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if (!ValueUtil.isNull(voReturnVal)){}

    }, voInitValue);    
}

/*
 * "원스크린" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){

    var btn2 = e.control;

    var selIdx = app.lookup("grdCaseTrprList").getSelectedRowIndex();
    if(selIdx < 0) {
        util.Msg.alert(app, "대상자를 선택해주세요.");
        return false;
    }

    var sendValue = {"TRPR_INFO_NO" : util.Grid.getCellValue(app, "grdCaseTrprList", "TRPR_INFO_NO", selIdx)};

//    util.Dialog.open(app, "app/itgcm/bizcmmns/outsd/linkSinglScrinPop", "원스크린", 940, 760, function() {});
    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_008", "원스크린", 1200, 760, function() {}, sendValue);
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){

    // 프리폼 필수값 유효성 체크 (저장 confirm 전에 체크)
    if (!util.validate(app, "grpSrvcGrPvsnPlanInfo")) return false; // 계획상세

    if (ValueUtil.isNull(app.lookup("txaSrvcGoalCn").value)) {
        util.Msg.alert(app, "서비스목표내용은(는) 필수 입력 항목입니다.");
        return false;
    }

    var sSrvcExcnBizNo = app.lookup("dsDetailInfo").getValue(0, "SRVC_EXCN_BIZ_NO"); //서비스실행사업번호
    var sSrvcExcnBizNm = app.lookup("dsDetailInfo").getValue(0, "SRVC_EXCN_BIZ_NM"); //서비스실행사업명

    if(sSrvcExcnBizChcPsbltyYn == "Y") {
        if(ValueUtil.isNull(sSrvcExcnBizNo) || ValueUtil.isNull(sSrvcExcnBizNm)) {
            util.Msg.alert(app, "서비스실행사업을 선택해주십시요.");
            return false;
        }
    }

    // 미지원/삭제 코드 선택 확인
    var bFlag = true;
    var sMsg  = "";

    var comList = AppUtil.getComponentList(app, "grpData", "combobox");
    for(var i=0; i<comList.length; i++) {
        var comObj = comList[i];

        var sText       = comObj.text;
        var sFiledLabel = comObj.fieldLabel;

        if(comObj.enabled && !comObj.readonly) {
            if(sText.indexOf('삭제') > -1 || sText.indexOf('미지원') > -1) {
                bFlag = false;

                if(ValueUtil.isNull(sMsg)) {
                    sMsg = sFiledLabel + "을(를) 확인해 주세요.";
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

    var dsCaseTrprList = app.lookup("dsCaseTrprList");
    if(dsCaseTrprList.getRowCount() == 0) {
        util.Msg.alert(app, "대상자목록을 입력해주십시요.");
        return false;
    } else {
        if(dsCaseTrprList.getRowCount() == dsCaseTrprList.getRowStatedCount(cpr.data.tabledata.RowState.DELETED)) {
            util.Msg.alert(app, "대상자목록을 입력해주십시요.");
            return false;
        }
    }
    if (!util.validate(app, "grpCaseTrprList")) return false; // 대상자 목록

    var sMsg = "";    

    for(var i=0; i<dsCaseTrprList.getRowCount(); i++) {
        var nRowType     = dsCaseTrprList.getRowState(i);

        var sCaseTrmnYmd = dsCaseTrprList.getValue(i, "CASE_TRMN_YMD"); //사례종결일자
        if(!ValueUtil.isNull(sCaseTrmnYmd)) {
            if(nRowType == cpr.data.tabledata.RowState.INSERTED) {
                if(ValueUtil.isNull(sMsg)) {
                    sMsg = (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")의 사례가 종결되어 등록이 불가능합니다.";
                } else {
                    sMsg = sMsg + "\n" + (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")의 사례가 종결되어 등록이 불가능합니다.";
                }
            }
        }
    }

    if(!ValueUtil.isNull(sMsg)) {
        util.Msg.alert(app, sMsg);
        return false;
    }

    if(app.lookup("dsDetailInfo").getValue(0, "SRVC_TYPE_SE_CD") == "04" &&
        app.lookup("dsDetailInfo").getValue(0, "SRVC_RESRCE_LCLAS_SE_CD") != "01") {
        if (!util.validate(app, "grpSrvcGrPlanProgMainList")) return false; // 프로그램 목록
    } 

    app.lookup("dmParam").clear();

    util.Submit.send(app, "subSrvcGrPvsnPlanSave", function(pbSuccess){
        if(pbSuccess){
            util.Msg.alert(app, "저장 되었습니다.");

            app.lookup("dmParam").setValue("UNT_TASKWK_SE_CD", untTaskwk);

            setDtlCrud("READ");

            doList("save");
        }
    });
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){

    setDtlCrud("UPDATE");

    app.lookup("ipbResrceNm").focus();
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){

    util.Msg.confirm(app, "CRM-M002", null, function() {
        app.lookup("dsDetailInfo")  .setRowStateAll(cpr.data.tabledata.RowState.DELETED);
        app.lookup("dsCaseTrprList").setRowStateAll(cpr.data.tabledata.RowState.DELETED);

        if(app.lookup("dsDetailInfo").getValue(0, "SRVC_TYPE_SE_CD") == "04") {
            if(app.lookup("dsProgramList").getRowCount() > 0) {
                app.lookup("dsProgramList").setRowStateAll(cpr.data.tabledata.RowState.DELETED);
            }
        }

        util.Submit.send(app, "subSrvcGrPvsnPlanDelete", function(pbSuccess){
            if(pbSuccess){
                util.Msg.alert(app, "INF-M000", "삭제 되었습니다.", function() {
                    if(typeof rtnVal == "function") {
                        rtnVal();
                    }

                    /** @type cpr.controls.MDIFolder */
                    var mdiCn = app.getRootAppInstance().lookup("mdiCn");
                    var appId = app.id;
                    if(appId.indexOf("$") > -1) {
                        appId = appId.substring(0, appId.lastIndexOf("$"));
                    }

                    var vcFindItem = mdiCn.findItemWithAppID(appId);
                    mdiCn.close(vcFindItem);
                });
            }
        });
    }, function() {
        // 취소 동작
        return false;
    }, "삭제확인");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){

    //사례대상자목록 Dataset 수정전 상태로 원복 
    var vcGrdList = app.lookup("grdCaseTrprList");

    var dsCaseTrprList = app.lookup("dsCaseTrprList");
    var dsProgramList  = app.lookup("dsProgramList");
    var dsDetailInfo   = app.lookup("dsDetailInfo");

    if (util.Grid.isModified(app, "grdCaseTrprList", "CRM", function() {
        // 확인 동작
        dsCaseTrprList.revert();
        dsProgramList .revert();
        dsDetailInfo  .revert();

        if(msCrudType != "CREATE") {
            setDtlCrud("READ");
        } else {
            setDtlCrud("CREATE");
        }

        // 데이터를 복원하고 취소, 목록 등 기능처리
        setDsCaseTrprRowCnt();
        setDsProgramRowCnt();

    }, function() {
        // 취소 동작
    })) return false;
    else {
        dsCaseTrprList.revert();
        dsProgramList .revert();
        dsDetailInfo  .revert();

        if(msCrudType != "CREATE") {
            setDtlCrud("READ");
        } else {
            setDtlCrud("CREATE");
        }

        setDsCaseTrprRowCnt();
        setDsProgramRowCnt();
    }
}

/*
 * 그리드에서 before-insert 이벤트 발생 시 호출.
 * Grid의 행이 추가되기 전에 발생하는 이벤트.
 */
function onGrdListBeforeInsert(e){

    var vaRowStateIndices = util.Grid.getRowStatedIndices(app, "grdCaseTrprList", cpr.data.tabledata.RowState.INSERTED);

    // 신규행 존재시 신규행 추가 방지
    if(vaRowStateIndices.length > 0){
//        util.Msg.alert(app, "이미 작성중인 대상자 목록이 있습니다.");
//        e.preventDefault();        
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e){

    //자원제공서비스검색
    var voInitValue = { "SRVC_YR"         : vsToday.substring(0,4),
                        "GR_TRGT_SRVC_YN" : "Y"
                        ,"SRVC_EXCN_BIZ_CHC_PSBLTY_YN" : sSrvcExcnBizChcPsbltyYn};

    if(msCrudType != "READ") {

        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/srvcResrcePop", "자원제공서비스분류 검색", 1280, 610, function(e){

            //콜백함수
            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;
    
            var dsDetailInfo = app.lookup("dsDetailInfo");
            var orgResrceNo  = dsDetailInfo.getValue(0, "RESRCE_NO");
    
            if(!ValueUtil.isNull(voReturnVal)){
                dsDetailInfo.setValue(0, "RESRCE_NO"                  , voReturnVal["RESRCE_NO"]);        //자원번호
                dsDetailInfo.setValue(0, "RESRCE_NM"                  , voReturnVal["PVSN_RESRCE_NM"]);   //자원제공서비스명 
                dsDetailInfo.setValue(0, "PVSN_PRNMNT_BGNG_YMD"       , voReturnVal["PVSN_BGNG_YMD"]);    //제공시작일자
                dsDetailInfo.setValue(0, "PVSN_PRNMNT_END_YMD"        , voReturnVal["PVSN_END_YMD"]);     //제공종료일자
                dsDetailInfo.setValue(0, "RSFR_INST_NO"               , voReturnVal["RSFR_INST_NO"]);     //자원제공주체번호
                dsDetailInfo.setValue(0, "RSFR_INST_NM"               , voReturnVal["RSFR_INST_NM"]);     //자원제공주체명
                dsDetailInfo.setValue(0, "SRVC_TYPE_SE_CD"            , voReturnVal["SRVC_TYPE_SE_CD"]);  //서비스유형구분코드
                dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_CHC_PSBLTY_YN", sSrvcExcnBizChcPsbltyYn);         //서비스실행사업선택가능여부
                dsDetailInfo.setValue(0, "SRVC_GR_PVSN_YN"            , "Y");                             //서비스집단제공여부
                // 2023.04.11[응용3팀-이상훈] 상담자원 구분을 위해 리턴값 추가
                dsDetailInfo.setValue(0, "SRVC_RESRCE_LCLAS_SE_CD"    , voReturnVal["SRVC_RESRCE_LCLAS_SE_CD"]);//서비스자원대분류구분코드
    
                if(sSrvcExcnBizChcPsbltyYn == "Y") {
                    dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_NO"       , voReturnVal["SRVC_EXCN_BIZ_NO"]); //서비스실행사업번호
                    dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_NM"       , voReturnVal["SRVC_EXCN_BIZ_NM"]); //서비스실행사업명
                }
    
                sResrceNo = voReturnVal["RESRCE_NO"]; //자원번호
    
                sProgListInqSe = "1";
                onCmbPlanServiceTypeSelectionChange();
    
                caseTrprList(sSrvcExcnBizChcPsbltyYn == "Y" ? voReturnVal["SRVC_EXCN_BIZ_NO"] : "");
    
//                if(app.lookup("dsCaseTrprList").getRowCount() > 0) {
//                    for(var i=0; i<app.lookup("dsCaseTrprList").getRowCount(); i++) {
//                        app.lookup("dsCaseTrprList").setValue(i, "RESRCE_NO", sResrceNo);
//    
//                        if(!ValueUtil.isNull(orgResrceNo) && orgResrceNo != voReturnVal["RESRCE_NO"]) {
//                            app.lookup("dsCaseTrprList").setValue(i, "SRVC_PVSN_PLAN_NO", "");
//                            app.lookup("dsCaseTrprList").setRowState(i, cpr.data.tabledata.RowState.INSERTED);
//                        }
//                    }
//                }
    
                if(app.lookup("dsProgramList").getRowCount() > 0) {
                    for(var i=0; i<app.lookup("dsProgramList").getRowCount(); i++) {
                        app.lookup("dsProgramList").setValue(i, "RESRCE_NO", sResrceNo);
    
                        if(!ValueUtil.isNull(orgResrceNo) && orgResrceNo != voReturnVal["RESRCE_NO"]) {
                            app.lookup("dsProgramList").setValue(i, "SRVC_PVSN_PLAN_NO", "");
                        }
                    }
                }
    
                util.Control.redraw(app, "grpSrvcGrPvsnPlanInfo");
            }
    
        }, voInitValue);
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput2Search(e){

    var initValue = { "LINK_UNT_TASKWK_SE_CD" : untTaskwk };

    if(msCrudType != "READ") {

        //종사자(담당자)검색
        util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {

            var dialog = e.control;
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                var dsDetailInfo = app.lookup("dsDetailInfo");

                dsDetailInfo.setValue(0, "PIC_NM"      , voReturnVal.getValue("FLNM"));      //종사자명(FLNM_ENCPT)9
                dsDetailInfo.setValue(0, "PIC_NO"      , voReturnVal.getValue("MEMBER_NO")); //종사자번호(MEMBER_NO)
                dsDetailInfo.setValue(0, "TKCG_INST_NO", voReturnVal.getValue("INST_NO"));   //기관번호(INST_NO)
                dsDetailInfo.setValue(0, "TKCG_INST_NM", voReturnVal.getValue("INST_NM"));   //기관명(INST_NM)

                util.Control.redraw(app, "grpSrvcGrPvsnPlanInfo");
            }
        }, initValue);
    }
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipb1Search(e){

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
                        app.lookup("dsCaseTrprList").addRow();
                        var cnt = util.Grid.getRowCount(app, "grdCaseTrprList")-1;
                    }

                    app.lookup("dsCaseTrprList").setValue(cnt, "RESRCE_NO"                 , sResrceNo);                        //자원번호
                    app.lookup("dsCaseTrprList").setValue(cnt, "TRPR_NM"                   , voReturnVal[i]["TRPR_NM"]);        //성명
                    app.lookup("dsCaseTrprList").setValue(cnt, "TRPR_BRTH_YMD"             , voReturnVal[i]["TRPR_BRTH_YMD"]);  //생년월일
                    app.lookup("dsCaseTrprList").setValue(cnt, "SXDC_SE_CD"                , voReturnVal[i]["SXDC_SE_CD"]);     //성별
                    app.lookup("dsCaseTrprList").setValue(cnt, "TRPR_INFO_NO"              , voReturnVal[i]["TRPR_INFO_NO"]);   //대상자번호
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_MNG_NO"               , voReturnVal[i]["CASE_MNG_NO"]);    //사례관리번호
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_MNG_ODRNO"            , voReturnVal[i]["CASE_MNG_ODRNO"]); //사례관리차수
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_BGNG_YMD"             , voReturnVal[i]["CASE_BGNG_YMD"]);  //사례시작일자
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_TRMN_YMD"             , voReturnVal[i]["CASE_TRMN_YMD"]);  //사례종결일자
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_PIC_NO"               , voReturnVal[i]["CASE_PIC_NO"]);    //사례담당자번호
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_PIC_NM"               , voReturnVal[i]["CASE_PIC_NM"]);    //사례담당자명
                    app.lookup("dsCaseTrprList").setValue(cnt, "PIC_INST_NO"               , voReturnVal[i]["PIC_INST_NO"]);    //담당자기관번호
                    app.lookup("dsCaseTrprList").setValue(cnt, "PIC_INST_NM"               , voReturnVal[i]["PIC_INST_NM"]);    //담당자기관명
                    app.lookup("dsCaseTrprList").setValue(cnt, "PIC_INST_NM"               , voReturnVal[i]["PIC_INST_NM"]);    //담당자기관명
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_PRGRS_STTS_TYPE_SE_CD", "01");                             //사례진행상태유형구분코드(01:사례관리)
                }

                util.Control.redraw(app, "grpCaseTrprList");

                util.Grid.selectRow(app, "grdCaseTrprList", 0, false);
            }
        }, initValue);
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbPlanServiceTypeSelectionChange(e){
    
    var cmbServiceType = app.lookup("cmbPlanServiceType");
    var vsSeltVal      = cmbServiceType.value;  
    var resrceLclas    = app.lookup("dsDetailInfo").getValue(0, "SRVC_RESRCE_LCLAS_SE_CD");
    
    if(ValueUtil.isNull(vsSeltVal)) return false;
    
    // 서비스 유형이 프로그램일 경우
    // 2023.04.11[응용3팀-이상훈] 프로그램(SRVC_TYPE_SE_CD:"04") 중 상담자원(SRVC_RESRCE_LCLAS_SE_CD:"01") 제외
    if (vsSeltVal == "04" && resrceLclas != "01") {
        
        /* 2023-03-22 사례계획과일괄등록과 집단서비스등록에서 u09, u10 일때만 프로그램이 표시되도록 함*/        
        if(untTaskwk == 'U09' || untTaskwk == 'U10'){
            util.Control.setVisible(app, true, "grpSrvcGrPlanProgMainList");
            onProgramList();
        }else{
            util.Control.setVisible(app, false, "grpSrvcGrPlanProgMainList");
            util.DataSet.clear(app, "dsProgramList");
        }
    } else {
        util.Control.setVisible(app, false, "grpSrvcGrPlanProgMainList");
        util.DataSet.clear(app, "dsProgramList");
    }
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onProgramList(){

    //프로그램 목록조회
    var resrceNo = util.DataSet.getValue(app, "dsDetailInfo", 0, "RESRCE_NO");
    var planNo   = util.DataSet.getValue(app, "dsDetailInfo", 0, "SRVC_PVSN_PLAN_NO");
    var svcType  = util.DataSet.getValue(app, "dsDetailInfo", 0, "SRVC_TYPE_SE_CD");

    if(resrceNo != "" || planNo != "") {
        util.DataMap.setValue(app, "dmParam", "RESRCE_NO"        , resrceNo);
        util.DataMap.setValue(app, "dmParam", "SRVC_PVSN_PLAN_NO", sProgListInqSe == "1" ? "" : planNo);

        util.DataSet.clear(app, "dsProgramList");

        //조회 서브미션 호출
        util.Submit.send(app, "subProgramList", function(pbSuccess) {
            if (pbSuccess) {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");

                setDsProgramRowCnt();
                
                if(planNo == "" || sProgListInqSe == "1") {
                    for(var i=0; i<app.lookup("dsProgramList").getRowCount(); i++) {
                        app.lookup("dsProgramList").setRowState(i, cpr.data.tabledata.RowState.INSERTED);
                    }
                }
            }

            util.Control.redraw(app, "grpSrvcGrPlanProgMainList");
        });
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 * 프로그램목록
 */
function onComSearchInput1Search2(e){
    
    if (app.lookup("dsDetailInfo").getValue(0, "APRV_STTS_SE_CD") != "2"){
        util.Msg.alert(app,"자원변경요청이 승인되지 않았습니다.\n자원 승인을 먼저 진행해 주세요.");
        return;
    }

    var resrceNo    = util.DataSet.getValue(app, "dsDetailInfo", 0, "RESRCE_NO");
    var voInitValue = {"RESRCE_NO" : resrceNo};
    var voDataSet   = app.lookup("dsProgramList");

    var rowState = voDataSet.getRowState(util.Grid.getIndex(app, "grdSrvcGrPlanProgMainList"));    
    if(rowState == cpr.data.tabledata.RowState.INSERTED) {

        //프로그램조회
        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/progrmInqPop", "프로그램조회", 1152, 648, function(e){

            //콜백함수        
            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                if(resrceNo != voReturnVal["RESRCE_NO"]) {
                    util.Msg.alert(app, "선택한 프로그램의 자원이 자원제공서비스과 동일하지 않습니다.");
                    return;
                }

                for(var i=0; i<voDataSet.getRowCount(); i++) {
                    var sProgrmNo = voDataSet.getValue(i, "PROGRM_NO");

                    if(sProgrmNo == voReturnVal["PROGRM_NO"]) {
                        util.Msg.alert(app, "동일한 프로그램이 존재합니다.\n다시 선택해주십시요.");
                        return;
                    }
                }

                var selIdx = util.Grid.getIndex(app, "grdSrvcGrPlanProgMainList");

                util.DataSet.setValue(app, "dsProgramList", selIdx, "RESRCE_NO"              , voReturnVal["RESRCE_NO"]);               //자원번호
                util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_NO"              , voReturnVal["PROGRM_NO"]);               //프로그램번호
                util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_TTL_NM"          , voReturnVal["PROGRM_TTL_NM"]);           //프로그램제목명
                util.DataSet.setValue(app, "dsProgramList", selIdx, "EDU_PROGRM_SE_CD"       , voReturnVal["EDU_PROGRM_SE_CD"]);        //교육프로그램구분코드
                util.DataSet.setValue(app, "dsProgramList", selIdx, "SRVC_RESRCE_LCLAS_SE_CD", voReturnVal["SRVC_RESRCE_LCLAS_SE_CD"]); //자원제공서비스대분류구분코드
                util.DataSet.setValue(app, "dsProgramList", selIdx, "SRVC_RESRCE_MLSFC_SE_CD", voReturnVal["SRVC_RESRCE_MLSFC_SE_CD"]); //자원제공서비스중분류구분코드
                util.DataSet.setValue(app, "dsProgramList", selIdx, "SRVC_RESRCE_SCLAS_SE_CD", voReturnVal["SRVC_RESRCE_SCLAS_SE_CD"]); //자원제공서비스소분류구분코드
                util.DataSet.setValue(app, "dsProgramList", selIdx, "SRVC_RESRCE_DTL_SE_CD"  , voReturnVal["SRVC_RESRCE_DTL_SE_CD"]);   //자원제공서비스상세구분코드
                util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_DSCRP_CN"        , voReturnVal["PROGRM_DSCRP_CN"]);         //프로그램설명내용
                util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_DGSTFN_CN"       , voReturnVal["PROGRM_DGSTFN_CN"]);        //프로그램만족도내용
                util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_CN"              , voReturnVal["PROGRM_CN"]);               //프로그램내용
                util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_BGNG_YMD"        , voReturnVal["PROGRM_BGNG_YMD"]);         //프로그램시작일자    
                util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_END_YMD"         , voReturnVal["PROGRM_END_YMD"]);          //프로그램종료일자    
                util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_SUM_HR"          , voReturnVal["PROGRM_SUM_HR"]);           //프로그램합계시간    
                util.DataSet.setValue(app, "dsProgramList", selIdx, "DEL_YN"                 , voReturnVal["DEL_YN"]);                  //삭제여부          

                util.Control.redraw(app, "grpSrvcGrPlanProgMainList");
            }

        }, voInitValue);
    }
}

/*
 * "집단제공계획불러오기" 버튼(btnCallPlanHstr)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCallPlanHstrClick(e){
    
    var btnCallPlanHstr = e.control;
    
    var detailUrl   = "app/itgcm/bizcmmns/popup/srvcGrPvsnPlanPop";
    var datailTitle = "서비스집단제공계획이력 불러오기";
    var voInitValue = {"UNT_TASKWK_SE_CD" : untTaskwk,
                        "SRVC_EXCN_BIZ_CHC_PSBLTY_YN" :  sSrvcExcnBizChcPsbltyYn};

    util.Dialog.open(app, detailUrl, datailTitle, 1200, 560, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if (!ValueUtil.isNull(voReturnVal)) {
            var dsDetailInfo = app.lookup("dsDetailInfo");
            if(dsDetailInfo.getRowCount() == 0) {
                dsDetailInfo.insertRow(0);
            }

            dsDetailInfo.setValue(0, "PLAN_FNDNG_YMD"             , voReturnVal["PLAN_FNDNG_YMD"]);        //계획수립일자
            dsDetailInfo.setValue(0, "PVSN_RESRCE_PRIR_RANK"      , voReturnVal["PVSN_RESRCE_PRIR_RANK"]); //제공자원우선순위
            dsDetailInfo.setValue(0, "RESRCE_NO"                  , voReturnVal["RESRCE_NO"]);             //자원번호
            dsDetailInfo.setValue(0, "RESRCE_NM"                  , voReturnVal["RESRCE_NM"]);             //자원명
            dsDetailInfo.setValue(0, "SRVC_TYPE_SE_CD"            , voReturnVal["SRVC_TYPE_SE_CD"]);       //서비스유형구분코드
            dsDetailInfo.setValue(0, "PVSN_PRNMNT_BGNG_YMD"       , voReturnVal["PVSN_PRNMNT_BGNG_YMD"]);  //제공예정시작일자
            dsDetailInfo.setValue(0, "PVSN_PRNMNT_END_YMD"        , voReturnVal["PVSN_PRNMNT_END_YMD"]);   //제공예정종료일자
            dsDetailInfo.setValue(0, "PVSN_PRNMNT_BGNG_HR"        , voReturnVal["PVSN_PRNMNT_BGNG_HR"]);   //제공예정시작시간
            dsDetailInfo.setValue(0, "PVSN_PRNMNT_END_HR"         , voReturnVal["PVSN_PRNMNT_END_HR"]);    //제공예정종료시간
            dsDetailInfo.setValue(0, "RSFR_INST_NO"               , voReturnVal["RSFR_INST_NO"]);          //자원제공주체번호
            dsDetailInfo.setValue(0, "RSFR_INST_NM"               , voReturnVal["RSFR_INST_NM"]);          //자원제공주체명
            dsDetailInfo.setValue(0, "PIC_NO"                     , voReturnVal["PIC_NO"]);                //담당자번호
            dsDetailInfo.setValue(0, "PIC_NM"                     , voReturnVal["PIC_NM"]);                //담당자명
            dsDetailInfo.setValue(0, "TKCG_INST_NO"               , voReturnVal["TKCG_INST_NO"]);          //담당기관번호
            dsDetailInfo.setValue(0, "TKCG_INST_NM"               , voReturnVal["TKCG_INST_NM"]);          //담당기관명
            dsDetailInfo.setValue(0, "SRVC_GOAL_CN"               , voReturnVal["SRVC_GOAL_CN"]);          //서비스목표내용
            dsDetailInfo.setValue(0, "SRVC_GOAL_TTL_NM"           , voReturnVal["SRVC_GOAL_TTL_NM"]);      //서비스목표제목명            
            dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_NO"           , sSrvcExcnBizChcPsbltyYn == "Y" ? voReturnVal["SRVC_EXCN_BIZ_NO"] : ""); //서비스실행사업번호
            dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_NM"           , sSrvcExcnBizChcPsbltyYn == "Y" ? voReturnVal["SRVC_EXCN_BIZ_NM"] : ""); //서비스실행사업명
            dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_CHC_PSBLTY_YN", sSrvcExcnBizChcPsbltyYn);              //서비스실행사업선택가능여부
            dsDetailInfo.setValue(0, "SRVC_GR_PVSN_YN"            , "Y");                                  //서비스집단제공여부

//            dsDetailInfo.setValue(0, "SRVC_PVSN_PLAN_NO"          , voReturnVal["SRVC_PVSN_PLAN_NO"]);     //서비스제공계획번호

            sResrceNo = voReturnVal["RESRCE_NO"];                         //자원번호
            var sOrgResrceNo = dsDetailInfo.getValue(0, "ORG_RESRCE_NO"); //원자원번호

            sProgListInqSe = "1";
            onCmbPlanServiceTypeSelectionChange();

            //사례대상자조회 서브미션 호출
            app.lookup("dsCaseTrprList").clear();

            var dmParam = app.lookup("dmParam");
            dmParam.setValue("SRVC_PVSN_PLAN_NO", voReturnVal["SRVC_PVSN_PLAN_NO"]);
            dmParam.setValue("UNT_TASKWK_SE_CD" , untTaskwk);

            var dsCaseTrprList = app.lookup("dsCaseTrprList");

            util.Submit.send(app, "subCaseTrprList", function(pbSuccess){
                if(pbSuccess) {
                    for(var i=dsCaseTrprList.getRowCount(); i>=0; i--) {
                        var sCasePrgrsSttsTypeSeCd = dsCaseTrprList.getValue(i, "CASE_PRGRS_STTS_TYPE_SE_CD");
                        if(sCasePrgrsSttsTypeSeCd != "01") {
                            dsCaseTrprList.realDeleteRow(i);
                        } else {
                            if(!ValueUtil.isNull(sOrgResrceNo) && sResrceNo != sOrgResrceNo) {
                                dsCaseTrprList.setValue(i, "SRVC_PVSN_PLAN_NO", "");                                                          //서비스제공계획번호
                            } else {
                                dsCaseTrprList.setValue(i, "SRVC_PVSN_PLAN_NO", app.lookup("dsDetailInfo").getValue(0, "SRVC_PVSN_PLAN_NO")); //서비스제공계획번호
                            }                    
                            dsCaseTrprList.setValue(i, "RESRCE_NO"            , app.lookup("dsDetailInfo").getValue(0, "RESRCE_NO"));         //자원번호
        
                            dsCaseTrprList.setRowState(i, cpr.data.tabledata.RowState.INSERTED);
                        }
                    }
                }

                setDsCaseTrprRowCnt();

                util.Control.redraw(app, "grpSrvcGrPvsnPlanInfo");
                util.Control.redraw(app, "grpCaseTrprList");
            });
        }

    }, voInitValue);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 * 서비스실행사업명
 */
function onComSearchInput2Search2(e){

    var comSearchInput2 = e.control;

    var dsDetailInfo = app.lookup("dsDetailInfo");

    if(0 < dsDetailInfo.getRowCount()){
        var voInitValue = {"BIZ_YR" : vsToday.substring(0,4)};

        if(msCrudType != "READ") {

            //서비스실행사업조회
            util.Dialog.open(app, "app/itgcm/bizcmmns/popup/srvcExcnBizListPop", "서비스실행사업분류 검색", 1152, 648, function(e){

                //콜백함수
                var dialog      = e.control;
                var voReturnVal = dialog.returnValue;

                if(!ValueUtil.isNull(voReturnVal)){

                    dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_NO", voReturnVal["SRVC_EXCN_BIZ_NO"]); //서비스실행사업번호
                    dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_NM", voReturnVal["SRVC_EXCN_BIZ_NM"]); //서비스실행사업명

                    caseTrprList(voReturnVal["SRVC_EXCN_BIZ_NO"]);

                    util.Control.redraw(app, "grpSrvcGrPvsnPlanInfo");
                }
            }, voInitValue);
        }
    }
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 프로그램목록
 */
function onComBtnGrid20Insert(e){
    e.preventDefault();
    
    if (app.lookup("dsDetailInfo").getValue(0, "APRV_STTS_SE_CD") != "2"){
    	util.Msg.alert(app,"자원변경요청이 승인되지 않았습니다.\n자원 승인을 먼저 진행해 주세요.");
    	return;
    }

    var orgResrceNo = app.lookup("dsDetailInfo").getValue(0, "ORG_RESRCE_NO");
    var resrceNo    = util.DataSet.getValue(app, "dsDetailInfo", 0, "RESRCE_NO");
    
    var voInitValue = {
        "RESRCE_NO" : resrceNo,
        "MULTI_CHC" : true
    };
    var voDataSet   = app.lookup("dsProgramList");

    //프로그램조회
    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/progrmInqPop", "프로그램조회", 1152, 648, function(e){

        //콜백함수        
        var dialog      = e.control;
        /** @type Array */
        var voReturnVals = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVals)){
            for(var idx = 0; idx < voReturnVals.length; idx++){
                var voReturnVal = voReturnVals[idx];
                if(resrceNo != voReturnVal["RESRCE_NO"]) {
                    util.Msg.alert(app, "선택한 프로그램의 자원이 자원제공서비스과 동일하지 않습니다.");
                    return;
                }

                for(var i=0; i<voDataSet.getRowCount(); i++) {
                    var sProgrmNo = voDataSet.getValue(i, "PROGRM_NO");

                    if(sProgrmNo == voReturnVal["PROGRM_NO"]) {
                        util.Msg.alert(app, "동일한 프로그램이 존재합니다.\n다시 선택해주십시요.");
                        return;
                    }
                }
            }
            
            voReturnVals = voReturnVals.reverse();
            for(var idx = 0; idx < voReturnVals.length; idx++){
                var voReturnVal = voReturnVals[idx];
                app.lookup("grdSrvcGrPlanProgMainList").insertRowData(0, false, voReturnVal);
                
                if(orgResrceNo != resrceNo) {
                    app.lookup("dsProgramList").setValue(0, "SRVC_PVSN_PLAN_NO", "");        //서비스제공계획번호
                } else {
                    app.lookup("dsProgramList").setValue(0, "SRVC_PVSN_PLAN_NO", sPvPlanNo); //서비스제공계획번호
                }
            }
            setDsProgramRowCnt();
            util.Control.redraw(app, "grpSrvcGrPlanProgMainList");
        }

    }, voInitValue);
}

/*
 * 사용자 정의 컨트롤에서 restore 이벤트 발생 시 호출.
 * 취소 클릭 이벤트
 * 프로그램목록
 */
function onComBtnGrid20Restore(e){
    
    var comBtnGrid20 = e.control;
    
    //프로그램목록 취소버튼 이벤트(마지막 저장시점으로 변경)
    var vcGrdList = app.lookup("grdSrvcGrPlanProgMainList");

    if (util.Grid.isModified(app, "grdSrvcGrPlanProgMainList", "CRM", function() {
        // 확인 동작
        vcGrdList.dataSet.revert();

        // 데이터를 복원하고 취소, 목록 등 기능처리
        setDsProgramRowCnt();
        
    }, function() {
        // 취소 동작
    })) return false;
    else {
        setDsProgramRowCnt();    
    }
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
    if(appId.indexOf("$") > -1) {
        appId = appId.substring(0, appId.lastIndexOf("$"));
    }

    var vcFindItem = mdiCn.findItemWithAppID(appId);
    mdiCn.close(vcFindItem);
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb1Clear(e){
    
    var sipb1 = e.control;

    var nIdx  = util.Grid.getIndex(app, "grdCaseTrprList");
    var objDs = app.lookup("grdCaseTrprList").dataSet;
    for(var i=0; i<objDs.getColumnNames().length; i++) {
        objDs.setValue(nIdx, objDs.getColumnNames()[i], "");
    }

    var orgResrceNo = app.lookup("dsDetailInfo").getValue(0, "ORG_RESRCE_NO");
    var resrceNo    = app.lookup("dsDetailInfo").getValue(0, "RESRCE_NO");

    if(orgResrceNo != resrceNo) {
        objDs.setValue(nIdx, "SRVC_PVSN_PLAN_NO", "");        //서비스제공계획번호
    } else {
        objDs.setValue(nIdx, "SRVC_PVSN_PLAN_NO", sPvPlanNo); //서비스제공계획번호
    }

    objDs.setValue(nIdx, "RESRCE_NO", sResrceNo);             //자원번호
}
