/************************************************
 * @파일명 : casePlanInsert.js
 * @프로그램명 :  
 * @작성자 : Lee.Jun.Yeong
 * @작성일자: 2022. 4. 29. 오전 9:33:45
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//=================================================================================

var util = createCommonUtil();

var sUserNm = util.Auth.getUserInfo(app, "USER_NM");   //종사자명
var sUserNo = util.Auth.getUserInfo(app, "ENFSN_NO");  //종사자번호
var sInstNo = util.Auth.getUserInfo(app, "INST_NO");   //기관번호
var sInstNm = (util.Auth.getUserInfo(app, "AGENCY_CONTACTS").split("/"))[1];

var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK")      .replace(",", "").replace(",", "");
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", "");

//날짜설정
var vsFormat    = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat);
var vsToday     = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10); // 오늘일자(YYYYMMDD)

var sCaseMngNo    = null;
var sCaseMngOdrno = null;
var vsAppId       = null;
var vcEmbDefInfo  = null;
var resrceNo      = null;
var planNo        = null;
var svcType       = null;

var sMsCrudType   = "READ"; // step에 따른 탭 상태

var sSrvcExcnBizChcPsbltyYn = "N"; //서비스실행사업선택가능여부

//=================================================================================
// [Function]
//=================================================================================     

function setUrl(poData){
    
    vcEmbDefInfo = app.lookup("embapp2");
    vcEmbDefInfo.visible = true;
    vsAppId = poData;
    
    cpr.core.App.load(poData, function(loadedApp){
        if(loadedApp){
            vcEmbDefInfo.app = loadedApp;
        }
    });

}
exports.setUrl = setUrl;

function callList(poData1, poData2, poData3){

    sSrvcExcnBizChcPsbltyYn = poData3;

    setSrvcExcnBizView();

    util.Submit.send(app, "subOnLoad", function(pbSuccess) {

        if (pbSuccess) {
            util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO"    , poData1);
            util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO" , poData2);

            util.DataSet.clear(app, "dsCasePlanList");
            util.DataSet.clear(app, "dsProgramList");
            util.DataSet.clear(app, "dsGoalPlanCn");

            sCaseMngNo    = poData1;
            sCaseMngOdrno = poData2;

            //서비스실행사업대상 목록조회 서브미션 호출
            util.Submit.send(app, "subSrvcExcnBizTrgtList", function(pbSuccess) {

                //조회 서브미션 호출
                util.Submit.send(app, "subList", function(pbSuccess) {
                    if (pbSuccess) {

                        setDsCasePlanRowCnt();
                        var dsCasePlanList = app.lookup("dsCasePlanList");
                        if(dsCasePlanList.getRowCount() == 0){
                            app.lookup("cmnDaterangePicker5").visible = false;
                        } else {
                            app.lookup("cmnDaterangePicker5").visible = true;
                        }
                        
                        //사례계획 목표계획내용 조회 서브미션 호출
                        util.Submit.send(app, "subGoalPlanCn", function(pbSuccess) {

                            if(app.lookup("dsGoalPlanCn").getRowCount() == 0) {
                                app.lookup("dsGoalPlanCn").insertRow(0);
                            }
                        
                            callDetailList();

                            //조회되었습니다.
                            util.Msg.notify(app, "INF-M001");

                            util.Control.redraw(app, "grpCasePlanList");
                            util.Control.redraw(app, "grpGoalPlanCn");
                            util.Control.redraw(app, "grpCasePlanDetail");

                            util.Grid.selectRow(app, "grdCasePlanList", 0, false);

                             /* 2023-02-10 응용3팀외 프로그램 서비스유형 프로그램 선택시 하단 프로그램/담당자 입력 그리드 visible false*/
                             /* 2023-03-22 untTaskwk == "U07" || untTaskwk == "U08" ||  제거 */
                             if(untTaskwk == "U09" || untTaskwk == "U10"){      
                                onCmbServiceTypeSelectionChange();
                             }                            
                        });
                    }
                });
            });
        }
    });
}
exports.callList = callList;

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(poData1, poData2, poData3) {
    
    var submission  = app.lookup("subPlanSave");
    
    // 그리드 내 컬럼 Null 체크
    var cnt = util.Grid.getRowCount(app, "grdCasePlanList");
//    if(cnt == 0) {
//        util.Msg.alert(app, "저장할 데이터가 없습니다.");
//        return false;
//    }
    
    var sPlanCn = util.DataSet.getValue(app, "dsGoalPlanCn", 0, "GOAL_PLAN_CN");
    if(ValueUtil.isNull(sPlanCn)) {
        app.lookup("dsGoalPlanCn").insertRow(0);
        util.Msg.alert(app, "종합목표를 입력해주십시요.", "", function(e) {
            app.lookup("cmnAutoHeightTextarea4").focus();            
        });
        
        return false;
    }

    for(var i=0; i<cnt; i++) {
        var sResrceNo      = util.DataSet.getValue(app, "dsCasePlanList", i, "RESRCE_NO");            //자원번호
        var sPlanYmd       = util.DataSet.getValue(app, "dsCasePlanList", i, "PLAN_FNDNG_YMD");       //계획수립일자
        var sPrnmntYmdS    = util.DataSet.getValue(app, "dsCasePlanList", i, "PVSN_PRNMNT_BGNG_YMD"); //제공예정시작일자
        var sPrnmntYmdE    = util.DataSet.getValue(app, "dsCasePlanList", i, "PVSN_PRNMNT_END_YMD");  //제공예정종료일자        
        var sSrvcGoalTtlNm = util.DataSet.getValue(app, "dsCasePlanList", i, "SRVC_GOAL_TTL_NM");     //서비스목표제목
        var sSrvcGoalCn    = util.DataSet.getValue(app, "dsCasePlanList", i, "SRVC_GOAL_CN");         //서비스목표내용
        var sSrvcExcnBizNo = util.DataSet.getValue(app, "dsCasePlanList", i, "SRVC_EXCN_BIZ_NO");     //서비스실행사업번호
        var sSrvcExcnBizNm = util.DataSet.getValue(app, "dsCasePlanList", i, "SRVC_EXCN_BIZ_NM");     //서비스실행사업명
        var sSrvcTypeSeCd  = util.DataSet.getValue(app, "dsCasePlanList", i, "SRVC_TYPE_SE_CD");      //서비스유형구분코드
        
        if(ValueUtil.isNull(sPlanYmd)) {
            util.Msg.alert(app, "계획목록의 " + (i+1) + "번째 계획상세 데이터에서 계획수립일자은(는) 필수 입력 항목입니다.");
            return false;
        }
        if(ValueUtil.isNull(sResrceNo)) {
            util.Msg.alert(app, "계획목록의 " + (i+1) + "번째 계획상세 데이터에서 자원제공서비스은(는) 필수 입력 항목입니다.");            
            return false;
        }
        if(ValueUtil.isNull(sPrnmntYmdS) || ValueUtil.isNull(sPrnmntYmdE)) {
            util.Msg.alert(app, "계획목록의 " + (i+1) + "번째 계획상세 데이터에서 자원제공기간은(는) 필수 입력 항목입니다.");
            return false;
        } 
        
        if(ValueUtil.isNull(sSrvcGoalTtlNm)) {
            util.Msg.alert(app, "계획목록의 " + (i+1) + "번째 계획상세 데이터에서 서비스목표제목은(는) 필수 입력 항목입니다.");
            return false;
        }
        if(ValueUtil.isNull(sSrvcGoalCn)) {
            util.Msg.alert(app, "계획목록의 " + (i+1) + "번째 계획상세 데이터에서 서비스목표내용은(는) 필수 입력 항목입니다.");
            return false;
        }

        if(sSrvcExcnBizChcPsbltyYn == "Y") {
            if(ValueUtil.isNull(sSrvcExcnBizNo) || ValueUtil.isNull(sSrvcExcnBizNm)) {
                util.Msg.alert(app, "계획목록의 " + (i+1) + "번째 계획상세 데이터에서 서비스실행사업은(는) 필수 입력 항목입니다.");
                return false;
            }
        }

        if(sSrvcTypeSeCd == "04") {
            if (!util.validate(app, "grdPlanProgMainList")) return false; // 프로그램 목록
        }
    }

    if(vsAppId != null) {
	    //1.업무영역 출력화면 유효성체크
    	if(vcEmbDefInfo.hasAppMethod("chkVal")){
        	if(!vcEmbDefInfo.callAppMethod("chkVal", "Y")) return false;
    	}
    }

    //2.단위업무_ACTION_URL 조회
    util.DataMap.setValue(app, "dmUrlParam", "CMMNS_CD"    , "UNT_TASKWK_ACTION_URL");
    util.DataMap.setValue(app, "dmUrlParam", "TASKWK_SE_CD", poData1);
    util.DataMap.setValue(app, "dmUrlParam", "STEP"        , "03");

    util.Submit.send(app, "subUrl", function(pbSuccess){
        if (pbSuccess) {
            var sPageUrl = null;

            for(var i=0; i< util.DataSet.getRowCount(app, "dsUrlList"); i++){
                sPageUrl = util.DataSet.getValue(app, "dsUrlList", i, "PAGE_URL");
            }

            //공통코드에 등록된 호출URL이 있는 경우
            if (!(ValueUtil.isNull(sPageUrl) || sPageUrl == 0)){
                submission.action = sPageUrl;
            }
            //공통코드에 등록된 호출URL이 없는 경우
            else {
                submission.action = "/isry/itgcm/casemng/caseunity/processCasePlanDetail.do";
            }

            //3.연결된 업무영역 화면이 있는 경우
            if(vsAppId != null) {
                //4.업무영역 출력화면에서 데이터셋만 추출하여 서브미션에 추가
                vcEmbDefInfo.getEmbeddedAppInstance().getAllDataControls().forEach(function(ctrl) {
                    if(ctrl.type == "dataset") {
                        submission.addRequestData(ctrl, "all");
                    }
                });
            }

            //5.저장이벤트 실행
            util.Submit.send(app, "subPlanSave", function(pbSuccess){
                if(pbSuccess) {
                    if(!(ValueUtil.isNull(sPageUrl) || sPageUrl == 0)) {
                        submission.action = "/isry/itgcm/casemng/caseunity/processCasePlanDetail.do";

                        util.Submit.send(app, "subPlanSave", function(pbSuccess){
                            if(pbSuccess) {
                                util.Msg.alert(app, "저장 되었습니다.");
                                doList("save");

                                if(app.getHostAppInstance().hasAppMethod("setStepNocs")) {
                                    app.getHostAppInstance().callAppMethod("setStepNocs");                            
                                }
                                if(app.getHostAppInstance().hasAppMethod("setDtlCrud")) {
                                    app.getHostAppInstance().callAppMethod("setDtlCrud", "READ");                            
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
                            app.getHostAppInstance().callAppMethod("setDtlCrud", "READ");                            
                        }
                    }
                } else {
                    util.Msg.alert(app, "단위업무 영역 저장 실패.");
                }
            });
        }
    });

    return true;
}
exports.doSave = doSave;

//불러오기 활성화 이벤트
function setDtlStts(msCrudType){
    
    sMsCrudType = msCrudType;

    if(msCrudType == "READ") {
        util.Control.setEnable(app, false, ["btnCallPlanHstr"]);
    } else if(msCrudType == "UPDATE") {
        //20221119-강화영-테스트
        try {
            util.Control.setEnable(app, true , ["btnCallPlanHstr"]);

            var nRowCnt = util.Grid.getRowCount(app, "grdCasePlanList");            
            if(nRowCnt == 0) {
                util.Control.setReadOnly(app, true , "grpCasePlanDetail");
            } else {
                util.Control.setReadOnly(app, false, "grpCasePlanDetail");
            }

        } catch(e){
            console.log(e);
        }        
    }

    if(vcEmbDefInfo == null) {
        vcEmbDefInfo = app.lookup("embapp2");
    }

    if(vcEmbDefInfo.hasAppMethod("setDtlStts")) { vcEmbDefInfo.callAppMethod("setDtlStts", msCrudType);}

    app.lookup("cmnAutoHeightTextarea4").focus();
}
exports.setDtlStts = setDtlStts;

//화면 하단 '취소'버튼 클릭시 DS를 REVERT처리
function setRevert(){

    app.lookup("dsCasePlanList").revert();
    app.lookup("dsGoalPlanCn")  .revert();
    app.lookup("dsProgramList") .revert();

    setDsCasePlanRowCnt();
    setDsProgMainRowCnt();

    onCmbServiceTypeSelectionChange();

    if(vcEmbDefInfo == null) {
        vcEmbDefInfo = app.lookup("embapp2");
    }

    if(vcEmbDefInfo.getEmbeddedAppInstance() != null) {
        vcEmbDefInfo.getEmbeddedAppInstance().getAllDataControls().forEach(function(ctrl) {
            if(ctrl.type == "dataset") {
                ctrl.revert();
            }
        });
    }
    
    if(untTaskwk == "U09" || untTaskwk == "U10")
        util.Grid.selectRow(app, "grdCasePlanList", 0);
    else
        util.Grid.selectRow(app, "grdCasePlanList", 0, false);
}
exports.setRevert = setRevert;

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {

    util.DataSet.clear(app, "dsCasePlanList");
    util.DataSet.clear(app, "dsGoalPlanCn");
    util.DataSet.clear(app, "dsProgramList");

    setSrvcExcnBizView();

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {

            setDsCasePlanRowCnt();

            //사례계획 목표계획내용 조회 서브미션 호출
            util.Submit.send(app, "subGoalPlanCn", function(pbSuccess) {

                //재조회시 서브화면 재조회 이벤트
                callDetailList();

                if (psStatus == "save") {
                    //갱신된 데이터가 조회되었습니다.
                    util.Msg.notify(app, "INF-M005");
                } else {
                    //조회되었습니다.
                    util.Msg.notify(app, "INF-M001");
                }

                util.Control.redraw(app, "grpCasePlanList");
                util.Control.redraw(app, "grpGoalPlanCn");
                util.Control.redraw(app, "grpCasePlanDetail");
    
                util.Grid.selectRow(app, "grdCasePlanList", 0, false);

                onCmbServiceTypeSelectionChange();
            });
        }
    });
}

function callDetailList() {

    console.log("callDetailList.sCaseMngNo=[" + sCaseMngNo + "]", "sCaseMngOdrno=[" + sCaseMngOdrno + "]");

    if(!ValueUtil.isNull(sCaseMngNo) && !ValueUtil.isNull(sCaseMngOdrno)) {
        if(vcEmbDefInfo == null) {
            vcEmbDefInfo = app.lookup("embapp2");
        }

        if(vcEmbDefInfo.hasAppMethod("callList")){
            console.log("callList_callDetailList.sCaseMngNo=[" + sCaseMngNo + "]", "sCaseMngOdrno=[" + sCaseMngOdrno + "]");
            vcEmbDefInfo.callAppMethod("callList", sCaseMngNo, sCaseMngOdrno);      
        }
    }
}

function setFilterProgrmDs() {

    var nIdx = util.Grid.getIndex(app, "grdCasePlanList");

    var sCaseMngNo      = util.Grid.getCellValue(app, "grdCasePlanList", "CASE_MNG_NO"        , nIdx); //사례관리번호
    var sCaseMngOdrno   = util.Grid.getCellValue(app, "grdCasePlanList", "CASE_MNG_ODRNO"     , nIdx); //사례관리차수
    var sSrvcPvsnPlanNo = util.Grid.getCellValue(app, "grdCasePlanList", "SRVC_PVSN_PLAN_NO"  , nIdx); //서비스제공계획번호
    var sResrceNo       = util.Grid.getCellValue(app, "grdCasePlanList", "RESRCE_NO"          , nIdx); //자원번호
    var sRowIdx         = util.Grid.getCellValue(app, "grdCasePlanList", "CASE_PLAN_ROW_INDEX", nIdx);

    var objDs = app.lookup("dsProgramList");
    var sCondition = null;
        sCondition = "CASE_MNG_NO == '" + sCaseMngNo +"' && CASE_MNG_ODRNO == '" + sCaseMngOdrno + "' && RESRCE_NO == '" + sResrceNo + "'";

    if(util.Grid.getRowState(app, "grdCasePlanList", nIdx) == cpr.data.tabledata.RowState.INSERTED) {
        sCondition = sCondition + " && CASE_PLAN_ROW_INDEX == '" + sRowIdx + "'";
    } else {
        sCondition = sCondition + " && SRVC_PVSN_PLAN_NO == '" + sSrvcPvsnPlanNo + "'"; 
    }
//    console.log("필터조건 : " + sCondition);

    objDs.clearFilter();
    objDs.setFilter(sCondition);
}

function setSrvcExcnBizView() {

    //console.log("sSrvcExcnBizChcPsbltyYn : " + sSrvcExcnBizChcPsbltyYn);

    util.Control.setVisible(app, false, "opt5");
    util.Control.setVisible(app, false, "grp1");

    if(sSrvcExcnBizChcPsbltyYn == "Y") {
        util.Control.setVisible(app, true, "opt5");
        util.Control.setVisible(app, true, "grp1");
    }
}

function setDsCasePlanRowCnt() {

    app.lookup("comGridTitle9").setAppProperty("rowCount",0);
    app.lookup("comGridTitle9").setAppProperty("rowCount", app.lookup("dsCasePlanList").getRowCount());
}

function setDsProgMainRowCnt() {

    app.lookup("comGridTitle7").setAppProperty("rowCount",0);
    app.lookup("comGridTitle7").setAppProperty("rowCount", util.Grid.getRowCount(app, "grdPlanProgMainList"));
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){

    app.lookup("cmnAutoHeightTextarea4").focus();
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrd10SelectionChange(e){

    //프로그램 목록조회
    var rowCnt = util.Grid.getRowCount(app, "grdCasePlanList");

    if(0 < rowCnt) {
        var selIdx = util.Grid.getIndex(app, "grdCasePlanList");

        resrceNo = util.DataSet.getValue(app, "dsCasePlanList", selIdx, "RESRCE_NO");
        planNo   = util.DataSet.getValue(app, "dsCasePlanList", selIdx, "SRVC_PVSN_PLAN_NO");
        svcType  = util.DataSet.getValue(app, "dsCasePlanList", selIdx, "SRVC_TYPE_SE_CD");
        var resrceLclas = util.DataSet.getValue(app, "dsCasePlanList", selIdx, "SRVC_RESRCE_LCLAS_SE_CD");

        // 2023.04.11[응용3팀-이상훈] 프로그램(SRVC_TYPE_SE_CD:"04") 중 상담자원(SRVC_RESRCE_LCLAS_SE_CD:"01") 제외
        console.log("aass",svcType == "04" && resrceLclas != "01");
        if(svcType == "04" && resrceLclas != "01") {
            setFilterProgrmDs();

            util.Control.setReadOnly(app, false, ["grpCasePlanDetail"]);
            //util.Control.setVisible (app, true , "grpPlanProgMainList");

            setDsProgMainRowCnt();

            util.Control.redraw(app, "grpCasePlanList");
            util.Control.redraw(app, "grpCasePlanDetail");
            //util.Control.redraw(app, "grpPlanProgMainList");

        } else {
            //util.Control.setVisible(app, false, "grpPlanProgMainList");
            //util.Control.redraw(app, "grpPlanProgMainList");
        }
    }
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdCasePlanListCellClick(e){

    //프로그램 목록조회
    var rowCnt = util.Grid.getRowCount(app, "grdCasePlanList");

    if(0 < rowCnt) {
        var selIdx = util.Grid.getIndex(app, "grdCasePlanList");

        resrceNo = util.DataSet.getValue(app, "dsCasePlanList", selIdx, "RESRCE_NO");
        planNo   = util.DataSet.getValue(app, "dsCasePlanList", selIdx, "SRVC_PVSN_PLAN_NO");
        svcType  = util.DataSet.getValue(app, "dsCasePlanList", selIdx, "SRVC_TYPE_SE_CD");
        var resrceLclas = util.DataSet.getValue(app, "dsCasePlanList", selIdx, "SRVC_RESRCE_LCLAS_SE_CD");

        // 2023.04.11[응용3팀-이상훈] 프로그램(SRVC_TYPE_SE_CD:"04") 중 상담자원(SRVC_RESRCE_LCLAS_SE_CD:"01") 제외
        if(svcType == "04" && resrceLclas != "01") {
            setFilterProgrmDs();

            util.Control.setReadOnly(app, false, ["grpCasePlanDetail"]);
            //util.Control.setVisible (app, true , "grpPlanProgMainList");

            setDsProgMainRowCnt();

            util.Control.redraw(app, "grpCasePlanList");
            util.Control.redraw(app, "grpCasePlanDetail");
            //util.Control.redraw(app, "grpPlanProgMainList");

        } else {
            //util.Control.setVisible(app, false, "grpPlanProgMainList");
            //util.Control.redraw(app, "grpPlanProgMainList");
        }
    }
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 계획목록
 */
function onComBtnGrid7Insert(e){

    //계획목록 행추가
    var selIdx = util.Grid.getIndex(app, "grdCasePlanList");

    var keyIdx = app.lookup("dsCasePlanList").getMax("CASE_PLAN_ROW_INDEX");
    if(ValueUtil.isNull(keyIdx)) {
        keyIdx = 1;
    } else {
        keyIdx = keyIdx + 1;
    }

    var nMaxRANK = app.lookup("dsCasePlanList").getMax("PVSN_RESRCE_PRIR_RANK");
    if(ValueUtil.isNull(nMaxRANK)) {
        nMaxRANK = 1;
    } else {
        nMaxRANK = nMaxRANK + 1;
    }

    util.DataSet.setValue(app, "dsCasePlanList", selIdx, "PVSN_RESRCE_PRIR_RANK"      , nMaxRANK);                //제공자원우선순위
    util.DataSet.setValue(app, "dsCasePlanList", selIdx, "PLAN_FNDNG_YMD"             , vsToday);                 //계획수립일자
    util.DataSet.setValue(app, "dsCasePlanList", selIdx, "CASE_MNG_NO"                , sCaseMngNo);              //사례관리번호
    util.DataSet.setValue(app, "dsCasePlanList", selIdx, "CASE_MNG_ODRNO"             , sCaseMngOdrno);           //사례관리차수
    util.DataSet.setValue(app, "dsCasePlanList", selIdx, "PIC_NM"                     , sUserNm);                 //종사자명
    util.DataSet.setValue(app, "dsCasePlanList", selIdx, "PIC_NO"                     , sUserNo);                 //종사자번호
    util.DataSet.setValue(app, "dsCasePlanList", selIdx, "TKCG_INST_NO"               , sInstNo);                 //기관번호
    util.DataSet.setValue(app, "dsCasePlanList", selIdx, "TKCG_INST_NM"               , sInstNm);                 //기관명
    util.DataSet.setValue(app, "dsCasePlanList", selIdx, "SRVC_EXCN_BIZ_CHC_PSBLTY_YN", sSrvcExcnBizChcPsbltyYn); //서비스실행사업선택가능여부
    util.DataSet.setValue(app, "dsCasePlanList", selIdx, "SRVC_GR_PVSN_YN"            , "N");                     //서비스집단제공여부
    util.DataSet.setValue(app, "dsCasePlanList", selIdx, "CASE_PLAN_ROW_INDEX"        , keyIdx);

    util.Control.setValue(app, "ipbPlanPicNo"  , sUserNm);
    util.Control.setValue(app, "ipbPlanInstNo" , sInstNm);

    setDsCasePlanRowCnt();
    
    app.lookup("cmnDaterangePicker5").visible = true;    
    
    util.Control.setReadOnly(app, false, "grpCasePlanDetail");
    util.Control.redraw(app, "grpCasePlanDetail");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onIpbPlanPicNmSearch(e){

    var initValue = { "LINK_UNT_TASKWK_SE_CD" : untTaskwk };

    if(sMsCrudType != "READ") {

        //종사자(담당자)검색
        util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {

            var dialog = e.control;
            var picIdx = app.lookup("grdCasePlanList").getSelectedRowIndex();
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                var dsCasePlanList = app.lookup("dsCasePlanList");

                for(var i=0; i<dsCasePlanList.getRowCount(); i++) {
                    var picNo = dsCasePlanList.getValue(i, "PIC_NO");

                    if(picNo == voReturnVal["FLNM"]) {
                        util.Msg.alert(app, "해당 담당자가 존재합니다.\n다시 선택해주십시요.");
                        return;
                    }
                }

                //리턴값 설정
                dsCasePlanList.setValue(picIdx, "PIC_NM"      , voReturnVal.getValue("FLNM"));      //종사자명(FLNM_ENCPT)
                dsCasePlanList.setValue(picIdx, "PIC_NO"      , voReturnVal.getValue("MEMBER_NO")); //종사자번호(MEMBER_NO)
                dsCasePlanList.setValue(picIdx, "TKCG_INST_NM", voReturnVal.getValue("INST_NM"));   //기관명(INST_NM)
                dsCasePlanList.setValue(picIdx, "TKCG_INST_NO", voReturnVal.getValue("INST_NO"));   //기관번호(INST_NO)
    
                util.Control.redraw(app, "grpCasePlanList");
                util.Control.redraw(app, "grpCasePlanDetail");
            }
        }, initValue);        
    }
}



/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 * 자원 검색
 */
function onSipb5Search(e){

    if(0 < util.Grid.getRowCount(app, "grdCasePlanList")){
        var voInitValue = {"SRVC_YR" : vsToday.substring(0,4)};

        //자원조회
        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/srvcResrcePop", "자원제공서비스분류 검색", 1350, 610, function(e){

            //콜백함수
            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                var selIdx = util.Grid.getIndex(app, "grdCasePlanList");

                util.DataSet.setValue(app, "dsCasePlanList", selIdx, "RESRCE_NO"            , voReturnVal["RESRCE_NO"]);        //자원번호
                util.DataSet.setValue(app, "dsCasePlanList", selIdx, "RESRCE_NM"            , voReturnVal["PVSN_RESRCE_NM"]);   //자원제공서비스명 
                util.DataSet.setValue(app, "dsCasePlanList", selIdx, "PVSN_PRNMNT_BGNG_YMD" , voReturnVal["PVSN_BGNG_YMD"]);    //제공시작일자
                util.DataSet.setValue(app, "dsCasePlanList", selIdx, "PVSN_PRNMNT_END_YMD"  , voReturnVal["PVSN_END_YMD"]);     //제공종료일자
                util.DataSet.setValue(app, "dsCasePlanList", selIdx, "RSFR_INST_NO"         , voReturnVal["RSFR_INST_NO"]);     //자원제공주체번호
                util.DataSet.setValue(app, "dsCasePlanList", selIdx, "RSFR_INST_NM"         , voReturnVal["RSFR_INST_NM"]);     //자원제공주체명
                util.DataSet.setValue(app, "dsCasePlanList", selIdx, "SRVC_TYPE_SE_CD"      , voReturnVal["SRVC_TYPE_SE_CD"]);  //서비스유형구분코드
                util.DataSet.setValue(app, "dsCasePlanList", selIdx, "SRVC_GR_PVSN_YN"      , "N");                             //서비스집단제공여부
                // 2023.04.11[응용3팀-이상훈] 상담자원 구분을 위해 리턴값 추가
                util.DataSet.setValue(app, "dsCasePlanList", selIdx, "SRVC_RESRCE_LCLAS_SE_CD", voReturnVal["SRVC_RESRCE_LCLAS_SE_CD"]); //서비스자원대분류구분코드

                resrceNo = voReturnVal["RESRCE_NO"];

                if(sSrvcExcnBizChcPsbltyYn != "Y") {
                    util.DataSet.setValue(app, "dsCasePlanList", selIdx, "SRVC_EXCN_BIZ_NM" , voReturnVal["SRVC_EXCN_BIZ_NM"]); //서비스실행사업명                    
                }


             /* 2023-02-10 응용3팀외 프로그램 서비스유형 프로그램 선택시 하단 프로그램/담당자 입력 그리드 visible false*/
             if(untTaskwk == "U07" || untTaskwk == "U08" || untTaskwk == "U09" || untTaskwk == "U10"){  
                    // 2023.04.11[응용3팀-이상훈] 프로그램(SRVC_TYPE_SE_CD:"04") 중 상담자원(SRVC_RESRCE_LCLAS_SE_CD:"01") 제외
                    if(voReturnVal["SRVC_TYPE_SE_CD"] == "04" && voReturnVal["SRVC_TYPE_SE_CD"] != "01") {
                        util.DataMap.setValue(app, "dmSearch", "RESRCE_NO"        , resrceNo);
                        util.DataMap.setValue(app, "dmSearch", "SRVC_PVSN_PLAN_NO", "");
                        util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO"      , sCaseMngNo);
                        util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO"   , sCaseMngOdrno);
    
                        util.DataSet.clear(app, "dsPlanProgramList");
    
                        //조회 서브미션 호출
                        util.Submit.send(app, "subProgramList", function(pbSuccess) {
                            if (pbSuccess) {
                                //조회되었습니다.
                                util.Msg.notify(app, "INF-M001");
    
                                var dsPlanProgramList = app.lookup("dsPlanProgramList");
    
                                for(var i=0; i<dsPlanProgramList.getRowCount(); i++) {
                                    var iDataRow = app.lookup("dsProgramList").addRowData(dsPlanProgramList.getRowData(i));
    //                                console.log("PROGRM : " + dsPlanProgramList.getRowData(i).PROGRM_NO);
    //                                console.log("PROGRM : " + app.lookup("dsProgramList").getValue(iDataRow.getIndex(), "PROGRM_NO"));
    
                                    if(util.Grid.getRowState(app, "grdCasePlanList", selIdx) == cpr.data.tabledata.RowState.INSERTED) {
                                        app.lookup("dsProgramList").setValue(iDataRow.getIndex(), "CASE_PLAN_ROW_INDEX", util.Grid.getCellValue(app, "grdCasePlanList", "CASE_PLAN_ROW_INDEX", selIdx));
                                    }
                                }
                            }
                        });
                    }
                    onCmbServiceTypeSelectionChange();
                 }

                util.Control.redraw(app, "grpCasePlanList");
                util.Control.redraw(app, "grpCasePlanDetail");
                //util.Control.redraw(app, "grpPlanProgMainList");
            }

        }, voInitValue);
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
/*
function onComSearchInput1Search(e){
    
    if (app.lookup("grdCasePlanList").getSelectedRow().getValue("APRV_STTS_SE_CD") != "2"){
        util.Msg.alert(app,"자원변경요청이 승인되지 않았습니다.\n자원 승인을 먼저 진행해 주세요.");
        return;
    }

    var selIdx   = util.Grid.getIndex(app, "grdCasePlanList");
    var resrceNo = util.DataSet.getValue(app, "dsCasePlanList", selIdx, "RESRCE_NO");

    var voInitValue = {"RESRCE_NO" : resrceNo};
    var voDataSet   = app.lookup("dsProgramList");

    //프로그램조회
    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/progrmInqPop", "프로그램조회", 1152, 648, function(e){
        
        //콜백함수
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            if(resrceNo != voReturnVal["RESRCE_NO"]) {
                util.Msg.alert(app, "선택한 프로그램의 자원이 자원제공서비스와 동일하지 않습니다.");
                return;
            }

            for(var i=0; i<voDataSet.getRowCount(); i++) {
                var sProgrmNo = voDataSet.getValue(i, "PROGRM_NO");
                if(sProgrmNo == voReturnVal["PROGRM_NO"]) {
                    util.Msg.alert(app, "동일한 프로그램이 존재합니다.\n다시 선택해주십시요.");
                    return;
                }            
            }

            var selIdx = util.Grid.getIndex(app, "grdPlanProgMainList");

            util.DataSet.setValue(app, "dsProgramList", selIdx, "RESRCE_NO"              , voReturnVal["RESRCE_NO"]);               //자원번호
            util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_NO"              , voReturnVal["PROGRM_NO"]);               //프로그램번호
            util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_TTL_NM"          , voReturnVal["PROGRM_TTL_NM"]);           //프로그램제목명
            util.DataSet.setValue(app, "dsProgramList", selIdx, "EDU_PROGRM_SE_CD"       , voReturnVal["EDU_PROGRM_SE_CD"]);        //교육프로그램구분코드
            util.DataSet.setValue(app, "dsProgramList", selIdx, "SRVC_RESRCE_LCLAS_SE_CD", voReturnVal["SRVC_RESRCE_LCLAS_SE_CD"]); //자원제공서비스대분류구분코드
            util.DataSet.setValue(app, "dsProgramList", selIdx, "SRVC_RESRCE_MCLAS_SE_CD", voReturnVal["SRVC_RESRCE_MCLAS_SE_CD"]); //자원제공서비스중분류구분코드
            util.DataSet.setValue(app, "dsProgramList", selIdx, "SRVC_RESRCE_SCLAS_SE_CD", voReturnVal["SRVC_RESRCE_SCLAS_SE_CD"]); //자원제공서비스소분류구분코드
            util.DataSet.setValue(app, "dsProgramList", selIdx, "SRVC_RESRCE_DTL_SE_CD"  , voReturnVal["SRVC_RESRCE_DTL_SE_CD"]);   //자원제공서비스상세구분코드
            util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_DSCRP_CN"        , voReturnVal["PROGRM_DSCRP_CN"]);         //프로그램설명내용
            util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_DGSTFN_CN"       , voReturnVal["PROGRM_DGSTFN_CN"]);        //프로그램만족도내용
            util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_BGNG_YMD"        , voReturnVal["PROGRM_BGNG_YMD"]);         //프로그램시작일자    
            util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_END_YMD"         , voReturnVal["PROGRM_END_YMD"]);          //프로그램종료일자    
            util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_SUM_HR"          , voReturnVal["PROGRM_SUM_HR"]);           //프로그램합계시간    
            util.DataSet.setValue(app, "dsProgramList", selIdx, "DEL_YN"                 , voReturnVal["DEL_YN"]);                  //삭제여부

            util.Control.redraw(app, "grpPlanProgMainList");
        }        
    }, voInitValue);
}
*/
/*
 * "계획불러오기" 버튼(btnCallPlanHstr)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCallPlanHstrClick(e){

    var detailUrl   = "app/itgcm/bizcmmns/popup/planHstrPop";
    var datailTitle = "서비스제공계획이력 불러오기";
    var voInitValue = {"CASE_MNG_NO" : sCaseMngNo
                        ,"CASE_MNG_ODRNO" : sCaseMngOdrno
                        ,"SRVC_EXCN_BIZ_CHC_PSBLTY_YN" : sSrvcExcnBizChcPsbltyYn};
    
    util.Dialog.open(app, detailUrl, datailTitle, 1200, 560, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if (!ValueUtil.isNull(voReturnVal)) {
            //app.lookup("dsCasePlanList").clear();

            if(voReturnVal.length > 0) {
                util.Control.setReadOnly(app, false, "grpCasePlanDetail");
            }

            for(var i=0; i<voReturnVal.length; i++) {
                var cnt = util.Grid.getRowCount(app, "grdCasePlanList");
                app.lookup("dsCasePlanList").insertRow(cnt);
                //app.lookup("dsCasePlanList").addRow();

                var nMaxRANK = app.lookup("dsCasePlanList").getMax("PVSN_RESRCE_PRIR_RANK");
                if(ValueUtil.isNull(nMaxRANK)) {
                    nMaxRANK = 1;
                } else {
                    nMaxRANK = nMaxRANK + 1;
                }

                app.lookup("dsCasePlanList").setValue(cnt, "RESRCE_NO"                  , voReturnVal[i]["RESRCE_NO"]);              //자원번호
                app.lookup("dsCasePlanList").setValue(cnt, "RESRCE_NM"                  , voReturnVal[i]["RESRCE_NM"]);              //자원명
                app.lookup("dsCasePlanList").setValue(cnt, "PLAN_FNDNG_YMD"             , voReturnVal[i]["PLAN_FNDNG_YMD"]);         //계획수립일자
                app.lookup("dsCasePlanList").setValue(cnt, "SRVC_TYPE_SE_CD"            , voReturnVal[i]["SRVC_TYPE_SE_CD"]);        //서비스유형구분 
                app.lookup("dsCasePlanList").setValue(cnt, "SRVC_GOAL_CN"               , voReturnVal[i]["SRVC_GOAL_CN"]);           //서비스목표내용
                app.lookup("dsCasePlanList").setValue(cnt, "SRVC_GOAL_TTL_NM"           , voReturnVal[i]["SRVC_GOAL_TTL_NM"]);       //서비스목표제목명
                app.lookup("dsCasePlanList").setValue(cnt, "PVSN_RESRCE_PRIR_RANK"      , nMaxRANK);                                 //제공자원우선순위
                app.lookup("dsCasePlanList").setValue(cnt, "PVSN_PRNMNT_BGNG_YMD"       , voReturnVal[i]["PVSN_PRNMNT_BGNG_YMD"]);   //제공예정시작일자
                app.lookup("dsCasePlanList").setValue(cnt, "PVSN_PRNMNT_END_YMD"        , voReturnVal[i]["PVSN_PRNMNT_END_YMD"]);    //제공예정종료일자
                app.lookup("dsCasePlanList").setValue(cnt, "PVSN_PRNMNT_BGNG_HR"        , voReturnVal[i]["PVSN_PRNMNT_BGNG_HR"]);    //제공예정시작시간
                app.lookup("dsCasePlanList").setValue(cnt, "PVSN_PRNMNT_END_HR"         , voReturnVal[i]["PVSN_PRNMNT_END_HR"]);     //제공예정종료시간
                app.lookup("dsCasePlanList").setValue(cnt, "RSFR_INST_NM"               , voReturnVal[i]["RSFR_INST_NM"]);           //자원제공주체명
                app.lookup("dsCasePlanList").setValue(cnt, "PIC_NM"                     , voReturnVal[i]["PIC_NM"]);                 //담당자명
                app.lookup("dsCasePlanList").setValue(cnt, "PIC_NO"                     , voReturnVal[i]["PIC_NO"]);                 //담당자번호
                app.lookup("dsCasePlanList").setValue(cnt, "TKCG_INST_NO"               , voReturnVal[i]["TKCG_INST_NO"]);           //담당기관번호
                app.lookup("dsCasePlanList").setValue(cnt, "TKCG_INST_NM"               , voReturnVal[i]["TKCG_INST_NM"]);           //담당기관명
                app.lookup("dsCasePlanList").setValue(cnt, "SRVC_EXCN_BIZ_NO"           , sSrvcExcnBizChcPsbltyYn == "Y" ? voReturnVal[i]["SRVC_EXCN_BIZ_NO"] : ""); //서비스실행사업번호
                app.lookup("dsCasePlanList").setValue(cnt, "SRVC_EXCN_BIZ_NM"           , sSrvcExcnBizChcPsbltyYn == "Y" ? voReturnVal[i]["SRVC_EXCN_BIZ_NM"] : ""); //서비스실행사업명
                app.lookup("dsCasePlanList").setValue(cnt, "SRVC_EXCN_BIZ_CHC_PSBLTY_YN", sSrvcExcnBizChcPsbltyYn);                  //서비스실행사업선택가능여부
                app.lookup("dsCasePlanList").setValue(cnt, "SRVC_GR_PVSN_YN"            , "N");                                      //서비스집단제공여부
                app.lookup("dsCasePlanList").setValue(cnt, "CASE_MNG_NO"                , sCaseMngNo);                               //사례관리번호
                app.lookup("dsCasePlanList").setValue(cnt, "CASE_MNG_ODRNO"             , sCaseMngOdrno);                            //사례관리차수
                // 2023.04.11[응용3팀-이상훈] 상담자원 구분을 위해 리턴값 추가
                app.lookup("dsCasePlanList").setValue(cnt, "SRVC_RESRCE_LCLAS_SE_CD"    , voReturnVal[i]["SRVC_RESRCE_LCLAS_SE_CD"]);//서비스자원대분류구분코드

                var keyIdx = app.lookup("dsCasePlanList").getMax("CASE_PLAN_ROW_INDEX");
                if(ValueUtil.isNull(keyIdx)) {
                    keyIdx = 1;
                } else {
                    keyIdx = keyIdx + 1;
                }
                app.lookup("dsCasePlanList").setValue(cnt, "CASE_PLAN_ROW_INDEX"        , keyIdx);
                // 2023.04.11[응용3팀-이상훈] 프로그램(SRVC_TYPE_SE_CD:"04") 중 상담자원(SRVC_RESRCE_LCLAS_SE_CD:"01") 제외
                if(voReturnVal[i]["SRVC_TYPE_SE_CD"] == "04" && voReturnVal[i]["SRVC_RESRCE_LCLAS_SE_CD"] != "01") {
                    util.DataMap.setValue(app, "dmSearch", "RESRCE_NO"        , voReturnVal[i]["RESRCE_NO"]);
                    util.DataMap.setValue(app, "dmSearch", "SRVC_PVSN_PLAN_NO", "");
                    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO"      , sCaseMngNo);
                    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO"   , sCaseMngOdrno);

                    util.DataSet.clear(app, "dsPlanProgramList");

                    //조회 서브미션 호출
                    util.Submit.send(app, "subProgramList", function(pbSuccess) {
                        if (pbSuccess) {
                            //조회되었습니다.
                            util.Msg.notify(app, "INF-M001");

                            var dsPlanProgramList = app.lookup("dsPlanProgramList");
                            for(var i=0; i<dsPlanProgramList.getRowCount(); i++) {
                                var iDataRow = app.lookup("dsProgramList").addRowData(dsPlanProgramList.getRowData(i));

                                app.lookup("dsProgramList").setValue(iDataRow.getIndex(), "CASE_PLAN_ROW_INDEX", keyIdx);
                            }
                        }
                    });
                }
            }

            setDsCasePlanRowCnt();

            util.Control.redraw(app, "grpCasePlanList");
            util.Control.redraw(app, "grpCasePlanDetail");

            util.Grid.selectRow(app, "grdCasePlanList", 0, false);

            onGrdCasePlanListCellClick();
        }
    }, voInitValue);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbServiceTypeSelectionChange(e){

    var cmbServiceType = app.lookup("cmbPlanServiceType");
    var vsSeltVal      = cmbServiceType.value;  
    
    if (ValueUtil.isNull(app.lookup("grdCasePlanList").getSelectedRow())){
        util.Control.setVisible(app, false, "grpExcnProgMainList");
        app.lookup("dsProgramList").clearFilter();
        return false;
    }
    var resrceLclas    = app.lookup("grdCasePlanList").getSelectedRow().getValue("SRVC_RESRCE_LCLAS_SE_CD");

//    if(ValueUtil.isNull(vsSeltVal)) return false;

    // 서비스 유형이 프로그램일 경우
    // 2023.04.11[응용3팀-이상훈] 프로그램(SRVC_TYPE_SE_CD:"04") 중 상담자원(SRVC_RESRCE_LCLAS_SE_CD:"01") 제외
    if (vsSeltVal == "04" && resrceLclas != "01") {
        //util.Control.setVisible(app, true, "grpPlanProgMainList");

        //setFilterProgrmDs();

        //setDsProgMainRowCnt();

    } else {
        //util.Control.setVisible(app, false, "grpPlanProgMainList");

        app.lookup("dsProgramList").clearFilter();
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSrvcExcnBizSelectionChange(e){

    var cmbSrvcExcnBiz = e.control;

    var objGrd = app.lookup("grdCasePlanList");
    var rowIdx = objGrd.getSelectedRow().getIndex();

    util.DataSet.setValue(app, "dsCasePlanList", rowIdx, "SRVC_EXCN_BIZ_NM", cmbSrvcExcnBiz.text); //서비스실행사업명
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 * 계획목록
 */
function onComBtnGrid7BeforeDelete(e){

    var comBtnGrid7 = e.control;    

    var nIdx = util.Grid.getIndex(app, "grdCasePlanList");
    
    var sSrvcGrPvsnYn = util.Grid.getCellValue(app, "grdCasePlanList", "SRVC_GR_PVSN_YN", nIdx); //서비스집단제공여부
    if(sSrvcGrPvsnYn == "Y") {
        util.Msg.alert(app, "집단서비스는 '사례계획일괄등록'에서 삭제 해주시기 바랍니다.");
        return false;
    }

    var sCaseMngNo      = util.Grid.getCellValue(app, "grdCasePlanList", "CASE_MNG_NO"        , nIdx); //사례관리번호
    var sCaseMngOdrno   = util.Grid.getCellValue(app, "grdCasePlanList", "CASE_MNG_ODRNO"     , nIdx); //사례관리차수
    var sSrvcPvsnPlanNo = util.Grid.getCellValue(app, "grdCasePlanList", "SRVC_PVSN_PLAN_NO"  , nIdx); //서비스제공계획번호
    var sResrceNo       = util.Grid.getCellValue(app, "grdCasePlanList", "RESRCE_NO"          , nIdx); //자원번호
    var sRowIdx         = util.Grid.getCellValue(app, "grdCasePlanList", "CASE_PLAN_ROW_INDEX", nIdx);

//    if(util.Grid.getRowState(app, "grdCasePlanList", nIdx) == cpr.data.tabledata.RowState.INSERTED) {
        for(var i=util.Grid.getRowCount(app, "grdPlanProgMainList"); i>=0; i--) {
            if(util.Grid.getCellValue(app, "grdPlanProgMainList", "CASE_MNG_NO"        , i) == sCaseMngNo      &&
               util.Grid.getCellValue(app, "grdPlanProgMainList", "CASE_MNG_ODRNO"     , i) == sCaseMngOdrno   &&
               util.Grid.getCellValue(app, "grdPlanProgMainList", "SRVC_PVSN_PLAN_NO"  , i) == sSrvcPvsnPlanNo &&
               util.Grid.getCellValue(app, "grdPlanProgMainList", "RESRCE_NO"          , i) == sResrceNo       &&
               util.Grid.getCellValue(app, "grdPlanProgMainList", "CASE_PLAN_ROW_INDEX", i) == sRowIdx) {
                util.Grid.deleteRow(app, "grdPlanProgMainList", i);
            }
        }
//    }

    setDsProgMainRowCnt();

    //app.lookup("grpPlanProgMainList").redraw();
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid7Delete(e){
    
    var comBtnGrid7 = e.control;
    
    if(util.Grid.getRowCount(app, "grdCasePlanList") == 0) {
        //util.Control.setVisible (app, false, "grpPlanProgMainList");        
        util.Control.setReadOnly(app, true,  "grpCasePlanDetail");
        app.lookup("cmnDaterangePicker5").visible = false;
        
        //util.Control.redraw(app, "grpPlanProgMainList");
        util.Control.redraw(app, "grpCasePlanDetail");
    }

    setDsCasePlanRowCnt();
}

/*
 * 사용자 정의 컨트롤에서 beforeRestore 이벤트 발생 시 호출.
 * 취소버튼 클릭전 호출 이벤트(행 취소전에 체크할 비지니스 로직이 있는 경우 사용)
 * 계획목록
 */
function onComBtnGrid7BeforeRestore(e){

    var comBtnGrid7 = e.control;

    var nIdx          = util.Grid.getIndex(app, "grdCasePlanList");
    var sSrvcTypeSeCd = util.Grid.getCellValue(app, "grdCasePlanList", "SRVC_TYPE_SE_CD", nIdx);
    var sRowState     = util.Grid.getRowState(app, "grdCasePlanList", nIdx);

//    if(sSrvcTypeSeCd == "04" && sRowState == cpr.data.tabledata.RowState.DELETED) {
    if(sSrvcTypeSeCd == "04") {
//        for(var i=0; i<util.Grid.getRowCount(app, "grdPlanProgMainList"); i++) {
        for(var i=util.Grid.getRowCount(app, "grdPlanProgMainList"); i>=0; i--) {
            util.Grid.revertRowData(app, "grdPlanProgMainList", i);            
        }
    }

    setDsProgMainRowCnt();

    //app.lookup("grpPlanProgMainList").redraw();
}

/*
 * 사용자 정의 컨트롤에서 beforeInsert 이벤트 발생 시 호출.
 * 신규버튼 클릭전 호출 이벤트(신규 행 추가전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid8BeforeInsert(e){
    e.preventDefault();
    
    if (app.lookup("grdCasePlanList").getSelectedRow().getValue("APRV_STTS_SE_CD") != "2"){
        util.Msg.alert(app,"자원변경요청이 승인되지 않았습니다.\n자원 승인을 먼저 진행해 주세요.");
        return;
    }

    var planSelIdx   = util.Grid.getIndex(app, "grdCasePlanList");
    var resrceNo = util.DataSet.getValue(app, "dsCasePlanList", planSelIdx, "RESRCE_NO");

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
            if(ValueUtil.isNull(planNo)) {
                planNo = util.DataSet.getValue(app, "dsCasePlanList", planSelIdx, "SRVC_PVSN_PLAN_NO");
            }
            
            for(var idx = 0; idx < voReturnVals.length; idx++) {
                var voReturnVal = voReturnVals[idx];
                if(resrceNo != voReturnVal["RESRCE_NO"]) {
                    util.Msg.alert(app, "선택한 프로그램의 자원이 자원제공서비스와 동일하지 않습니다.");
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
            for(var idx = 0; idx < voReturnVals.length; idx++) {
                
                var voReturnVal = voReturnVals[idx];
                
                app.lookup("grdPlanProgMainList").insertRowData(0, false, voReturnVal);
    
                util.DataSet.setValue(app, "dsProgramList", 0, "CASE_MNG_NO"            , sCaseMngNo);                             //사례관리번호
                util.DataSet.setValue(app, "dsProgramList", 0, "CASE_MNG_ODRNO"         , sCaseMngOdrno);                          //사례관리차수
                util.DataSet.setValue(app, "dsProgramList", 0, "SRVC_PVSN_PLAN_NO"      , planNo);                                 //서비스제공계획번호
    
                if(util.Grid.getRowState(app, "grdCasePlanList", planSelIdx) == cpr.data.tabledata.RowState.INSERTED) {
                    util.DataSet.setValue(app, "dsProgramList", 0, "CASE_PLAN_ROW_INDEX", util.Grid.getCellValue(app, "grdCasePlanList", "CASE_PLAN_ROW_INDEX", planSelIdx));
                }
            }
            setDsProgMainRowCnt();
            //util.Control.redraw(app, "grpPlanProgMainList");
        }        
    }, voInitValue);
}
