/************************************************
 * @파일명 : caseExcnInsert.js
 * @프로그램명 :  
 * @작성자 : Lee.Jun.Yeong
 * @작성일자: 2022. 6. 20. 오전 09:02:11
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

//날짜설정
var vsFormat    = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat);
var vsToday     = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10); // 오늘일자(YYYYMMDD)

var sCaseMngNo    = null;
var sCaseMngOdrno = null;
var vsAppId       = null;
var vcEmbDefInfo  = null;
var resrceNo      = null;
var pvsnNo        = null;
var svcType       = null;
var sDdlnCrtrYmd  = null;
var sDdlnYm       = null;

var sMsCrudType   = "READ";

var sSrvcExcnBizChcPsbltyYn = "N"; //서비스실행사업선택가능여부

//=================================================================================
// [Function]
//=================================================================================     

function setUrl(poData){
    
    vcEmbDefInfo = app.lookup("embapp3");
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
            util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO"      , poData1);
            util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO"   , poData2);
            util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD" , untTaskwk);

            util.DataSet.clear(app, "dsCaseExcnList");
            util.DataSet.clear(app, "dsProgramList");

            sCaseMngNo    = poData1;
            sCaseMngOdrno = poData2;

            //서비스실행사업대상 목록조회 서브미션 호출
            util.Submit.send(app, "subSrvcExcnBizTrgtList", function(pbSuccess) {

                //조회 서브미션 호출
                util.Submit.send(app, "subList", function(pbSuccess) {
                    if (pbSuccess) {
                        var objDs = app.lookup("dsCaseMngDdlnCrtrInfo");
                        if(objDs.getRowCount() > 0) {
                            sDdlnCrtrYmd = objDs.getValue(0, "DDLN_CRTR_YMD"); //마감기준일자
                            sDdlnYm      = objDs.getValue(0, "DDLN_YM");       //마감년월
                        }

                        setDsCaseExcnRowCnt();

                        callDetailList();

                        var dsCaseExcnList = app.lookup("dsCaseExcnList");
                        if(dsCaseExcnList.getRowCount() == 0){
                            app.lookup("cmnDaterangePicker1").visible = false;
                        } else {
                            app.lookup("cmnDaterangePicker1").visible = true;
                        }
            
                        //조회되었습니다.
                        util.Msg.notify(app, "INF-M001");

                        util.Control.redraw(app, "grpCaseExcnList");
                        util.Control.redraw(app, "grpCaseExcnDetail");
                        //util.Control.redraw(app, "grpCaseExcnAtcmfl");

                        util.Grid.selectRow(app, "grdCaseExcnList", 0, false);

                        if(untTaskwk == "U02" || untTaskwk == "U04") {
                            sendData(0);    
                        }
                        
                        /* 2023-02-10 응용3팀외 프로그램 서비스유형 프로그램 선택시 하단 프로그램/담당자 입력 그리드 visible false*/
                        if(untTaskwk == "U07" || untTaskwk == "U08" || untTaskwk == "U09" || untTaskwk == "U10"){                          
                            onCmbServiceTypeSelectionChange();
                        } else {
                            /* 2023-05-08 응용3팀외 실행서비스 사업분류 목록 visible true */
                            util.Control.setVisible (app, true , "grpExcnSrvcBizClList");
                            
                            util.Control.redraw(app, "grpExcnSrvcBizClList");
                        }
                        
                        // 2023-04-14 계획의 종합 목표가 없는 경우 실행등록 안되게 수정
                        if(app.getHostAppInstance().lookup("btnUpdate").visible){ // 수정버튼이 보임(수정권한 있음)
                            if(ValueUtil.isNull(app.lookup("dsGoalPlanCn").getValue(0, "GOAL_PLAN_CN"))){
                                util.Msg.alert(app, "실행 등록을 위해서는\n계획의 종합목표를 등록하셔야 합니다.");
                                app.getHostAppInstance().lookup("btnUpdate").visible = false;
                            }
                        }
                        // 실행서비스 세부사업 목록 filter적용
                        var grdCaseExcnList = app.lookup("grdCaseExcnList");
                        if(grdCaseExcnList.getRowCount() > 0){
                            var nRow = grdCaseExcnList.getSelectedRowIndex();
                            var srvcPvsnNo = grdCaseExcnList.getDataRow(nRow).getValue("SRVC_PVSN_NO");
                            var resrceNo = grdCaseExcnList.getDataRow(nRow).getValue("RESRCE_NO");
                            app.lookup("dsExcnSrvcBizClList").setFilter("SRVC_PVSN_NO == '" + srvcPvsnNo +"' && RESRCE_NO == '" + resrceNo + "'");    
                        }
                        
                    }

                    // 2022-08-05 주석
//                    if(vcEmbDefInfo.hasAppMethod("callList")){
//                        vcEmbDefInfo.callAppMethod("callList", sCaseMngNo, sCaseMngOdrno);
//                    }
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
    
    var submission  = app.lookup("subExcnSave");

// 그리드 내 컬럼 Null 체크
    var cnt = util.Grid.getRowCount(app, "grdCaseExcnList");
    if(cnt == 0) {
        util.Msg.alert(app, "저장할 데이터가 없습니다.");
        return false;
    } 
    var sTrprInfoNo = "";
    //대상자번호 셋팅
    app.getHostAppInstance().getAllDataControls().forEach(function(ctrl) {
        if(ctrl.type == "dataset") {
            if(ctrl.id == "dsDetailInfo") {
                sTrprInfoNo  = ctrl.getValue(0, "TRPR_INFO_NO");
            }
        }
    });
    for(var i=0; i<cnt; i++) {
        var sResrceNo      = util.DataSet.getValue(app, "dsCaseExcnList", i, "RESRCE_NO");            //자원번호
        var sSrvcMthd      = util.DataSet.getValue(app, "dsCaseExcnList", i, "SRVC_PVSN_MTHD_SE_CD"); //서비스제공방법구분코드
        var sPvsnYmdS      = util.DataSet.getValue(app, "dsCaseExcnList", i, "SRVC_PVSN_BGNG_YMD");   //서비스제공시작일자
        var sPvsnYmdE      = util.DataSet.getValue(app, "dsCaseExcnList", i, "SRVC_PVSN_END_YMD");    //서비스제공종료일자
        var sSrvcPvsnTtlNm = util.DataSet.getValue(app, "dsCaseExcnList", i, "SRVC_PVSN_TTL_NM");     //서비스제공제목
        var sSrvcPvsnCn    = util.DataSet.getValue(app, "dsCaseExcnList", i, "SRVC_PVSN_CN");         //서비스제공내용
        var sSrvcExcnBizNo = util.DataSet.getValue(app, "dsCaseExcnList", i, "SRVC_EXCN_BIZ_NO");     //서비스실행사업번호
        var sSrvcExcnBizNm = util.DataSet.getValue(app, "dsCaseExcnList", i, "SRVC_EXCN_BIZ_NM");     //서비스실행사업명
        var sSrvcTypeSeCd  = util.DataSet.getValue(app, "dsCaseExcnList", i, "SRVC_TYPE_SE_CD");      //서비스유형구분코드

        var sRowType       = util.DataSet.getRowStateString(app, "dsCaseExcnList", i);

        var sMsg = "실행목록의 " + (i+1) + "번째 실행상세 데이터에서";

        //자원제공서비스
        if(sResrceNo == "") {
            util.Msg.alert(app, sMsg + " 자원제공서비스은(는) 필수 입력 항목입니다.");
            return false;
        }

        var bCheckVal = true;

        //자원제공기간
        if(sPvsnYmdS == "" || sPvsnYmdE == "") {
            util.Msg.alert(app, sMsg + " 자원제공기간은(는) 필수 입력 항목입니다.");
            return false;
        } else {
//            if(sRowType == "D") {
//                continue;
//            }

            if(!ValueUtil.isNull(sDdlnCrtrYmd)) {

                //1.마감기준일자 vs 당일 비교
                if(sDdlnCrtrYmd > vsToday) {
                    if(sPvsnYmdE.substring(0,6) < sDdlnYm) {
                        bCheckVal = false;
                    }
                } else {
                    if(sPvsnYmdE.substring(0,6) <= sDdlnYm) {
                        bCheckVal = false;
                    }
                }

                if(!bCheckVal) {
                    if(sRowType == "D") {
                        util.Msg.alert(app, sMsg +  " 월마감이 완료되어 삭제가 불가능합니다.");
                    } else {
                        util.Msg.alert(app, sMsg +  " 마감년월[" + sDdlnYm + "]의 마감기준일자[" + sDdlnCrtrYmd + "]를 확인 후 자원제공종료일자를 입력해 주세요.");
                    }
                    return false;
                }
            }
        }
        
        //제공방식
        if(ValueUtil.isNull(sSrvcMthd)) {
            util.Msg.alert(app, sMsg + " 제공방식은(는) 필수 입력 항목입니다.");
            return false;
        }
        
        //서비스제공제목
        if(ValueUtil.isNull(sSrvcPvsnTtlNm)) {
            util.Msg.alert(app, sMsg + " 서비스제공제목은(는) 필수 입력 항목입니다.");
            return false;
        }

        //서비스제공내용
        if(ValueUtil.isNull(sSrvcPvsnCn)) {
            util.Msg.alert(app, sMsg + " 서비스제공내용은(는) 필수 입력 항목입니다.");
            return false;
        }

        if(sSrvcExcnBizChcPsbltyYn == "Y") {
            if(ValueUtil.isNull(sSrvcExcnBizNo) || ValueUtil.isNull(sSrvcExcnBizNm)) {
                util.Msg.alert(app, "서비스실행사업을 선택해주십시요.");
                return false;
            }
        }     

        if(sSrvcTypeSeCd == "04") {
            if (!util.validate(app, "grdExcnProgMainList")) return false; // 프로그램 목록
        }
        app.lookup("dsCaseExcnList").setValue(i, "TRPR_INFO_NO", sTrprInfoNo);
    }
    
    var dsExcnSrvcBizClList = app.lookup("dsExcnSrvcBizClList");
    for(var i = 0; i < dsExcnSrvcBizClList.getRowCount(); i++){
        var excnDetaiaBizNo = dsExcnSrvcBizClList.getValue(i, "EXCN_SRVC_DETAIA_BIZ_NO");
        if(ValueUtil.isNull(excnDetaiaBizNo)){
            util.Msg.alert(app, "실행서비스 사업분류 목록에서\n실행서비스 세부사업명을 선택해주십시요.");
            return false;
        }
    }
    
    var comList = AppUtil.getComponentList(app, "grpCaseExcnList", ["grid"]);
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

//    if (!util.Grid.isModified(app, "grdCaseExcnList", "MSG")) return false;

    if(vsAppId != null) {
        //1.업무영역 출력화면 유효성체크
        if(vcEmbDefInfo.hasAppMethod("chkVal")){
            if(!vcEmbDefInfo.callAppMethod("chkVal", "Y")) return false;
        }
    }

    //2.단위업무_ACTION_URL 조회
    util.DataMap.setValue(app, "dmUrlParam", "CMMNS_CD"    , "UNT_TASKWK_ACTION_URL");
    util.DataMap.setValue(app, "dmUrlParam", "TASKWK_SE_CD", poData1);
    util.DataMap.setValue(app, "dmUrlParam", "STEP"        , "04");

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
                submission.action = "/isry/itgcm/casemng/caseunity/processCaseExcnDetail.do";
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
            util.Submit.send(app, "subExcnSave", function(pbSuccess){
                if(pbSuccess) {
                    if(!(ValueUtil.isNull(sPageUrl) || sPageUrl == 0)) {
                        submission.action = "/isry/itgcm/casemng/caseunity/processCaseExcnDetail.do";

                        util.Submit.send(app, "subExcnSave", function(pbSuccess){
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

//불러오기버튼 활성화 이벤트
function setDtlStts(msCrudType) {
    
    sMsCrudType = msCrudType;

    if(msCrudType == "READ") {
        util.Control.setEnable(app, false, ["btnCallPlanHstr", "btnCallExcnHstr"]);
    } else if(msCrudType == "UPDATE") {
        //20221119-강화영-테스트
        try {
            util.Control.setEnable(app, true,  ["btnCallPlanHstr", "btnCallExcnHstr"]);

            var nRowCnt = util.Grid.getRowCount(app, "grdCaseExcnList");
            if(nRowCnt == 0) {
                util.Control.setReadOnly(app, true , "grpCaseExcnDetail");               
            } else {
                util.Control.setReadOnly(app, false, "grpCaseExcnDetail");
            }

        } catch(e) {
            console.log(e);
        }
    }
    if(app.lookup("embapp3").hasAppMethod("setDtlStts")){ app.lookup("embapp3").callAppMethod("setDtlStts", msCrudType);}
//    app.focus(app.lookup("comsearchinput2"));
    app.focus(app.lookup("cmntimeinput2"));
}
exports.setDtlStts = setDtlStts;

//화면 하단 '취소'버튼 클릭시 DS를 REVERT처리
function setRevert(){

    app.lookup("dsCaseExcnList").revert();
    app.lookup("dsProgramList") .revert();

    setDsCaseExcnRowCnt();
    setDsProgMainRowCnt();

    onCmbServiceTypeSelectionChange();

    if(vcEmbDefInfo == null) {
        vcEmbDefInfo = app.lookup("embapp3");
    }

    if(vcEmbDefInfo.getEmbeddedAppInstance() != null) {
        vcEmbDefInfo.getEmbeddedAppInstance().getAllDataControls().forEach(function(ctrl) {
            if(ctrl.type == "dataset") {
                ctrl.revert();
            }
        });
    }
    if(untTaskwk == "U09" || untTaskwk == "U10")
        util.Grid.selectRow(app, "grdCaseExcnList", 0);
    else
        util.Grid.selectRow(app, "grdCaseExcnList", 0, false);
}
exports.setRevert = setRevert;

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {

    util.DataSet.clear(app, "dsCaseExcnList");
    util.DataSet.clear(app, "dsProgramList");

    setSrvcExcnBizView();

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {

            setDsCaseExcnRowCnt();

            callDetailList();
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }

            util.Control.redraw(app, "grpCaseExcnList");
            util.Control.redraw(app, "grpCaseExcnDetail");
            //util.Control.redraw(app, "grpCaseExcnAtcmfl");
            

            util.Grid.selectRow(app, "grdCaseExcnList", 0, false);
            
            if(untTaskwk == "U02" || untTaskwk == "U04") {
                sendData(0);    
            }

            onCmbServiceTypeSelectionChange();
        }
    });
}

function callDetailList() {

    console.log("callDetailList.sCaseMngNo=[" + sCaseMngNo + "]", "sCaseMngOdrno=[" + sCaseMngOdrno + "]");

    if(!ValueUtil.isNull(sCaseMngNo) && !ValueUtil.isNull(sCaseMngOdrno)) {
        if(vcEmbDefInfo == null) {
            vcEmbDefInfo = app.lookup("embapp3");
        }

        if(vcEmbDefInfo.hasAppMethod("callList")){
            console.log("callList_callDetailList.sCaseMngNo=[" + sCaseMngNo + "]", "sCaseMngOdrno=[" + sCaseMngOdrno + "]");
            vcEmbDefInfo.callAppMethod("callList", sCaseMngNo, sCaseMngOdrno);      
        }        
    }
}

function setFilterProgrmDs() {

    var nIdx = util.Grid.getIndex(app, "grdCaseExcnList");

    var sCaseMngNo    = util.Grid.getCellValue(app, "grdCaseExcnList", "CASE_MNG_NO"        , nIdx); //사례관리번호
    var sCaseMngOdrno = util.Grid.getCellValue(app, "grdCaseExcnList", "CASE_MNG_ODRNO"     , nIdx); //사례관리차수
    var sSrvcPvsnNo   = util.Grid.getCellValue(app, "grdCaseExcnList", "SRVC_PVSN_NO"       , nIdx); //서비스제공번호
    var sResrceNo     = util.Grid.getCellValue(app, "grdCaseExcnList", "RESRCE_NO"          , nIdx); //자원번호
    var sRowIdx       = util.Grid.getCellValue(app, "grdCaseExcnList", "CASE_EXCN_ROW_INDEX", nIdx);

    var objDs = app.lookup("dsProgramList");
    var sCondition = null;
        sCondition = "CASE_MNG_NO == '" + sCaseMngNo +"' && CASE_MNG_ODRNO == '" + sCaseMngOdrno + "' && RESRCE_NO == '" + sResrceNo + "'";

    if(util.Grid.getRowState(app, "grdCaseExcnList", nIdx) == cpr.data.tabledata.RowState.INSERTED) {
        sCondition = sCondition + " && CASE_EXCN_ROW_INDEX == '" + sRowIdx + "'";
    } else {
        sCondition = sCondition + " && SRVC_PVSN_NO == '" + sSrvcPvsnNo + "'"; 
    }
//    console.log("필터조건 : " + sCondition);

    objDs.clearFilter();
    objDs.setFilter(sCondition);
}

function sendData(nIndex) {

    if(nIndex < 0 || ValueUtil.isNull(nIndex)) {
        return;
    }

    var sendResrceNo = util.DataSet.getValue(app, "dsCaseExcnList", nIndex, "RESRCE_NO");
    var sendPvsnNo   = util.DataSet.getValue(app, "dsCaseExcnList", nIndex, "SRVC_PVSN_NO");
//    console.log("자원번호 : " + sendResrceNo);
//    console.log("서비스제공번호 : " + sendPvsnNo);

    if(vsAppId != null) {
        if(vcEmbDefInfo.hasAppMethod("srvcCall")){
            vcEmbDefInfo.callAppMethod("srvcCall", sendResrceNo, sendPvsnNo);
        }
    }
}

function setSrvcExcnBizView() {

    //console.log("sSrvcExcnBizChcPsbltyYn : " + sSrvcExcnBizChcPsbltyYn);

    util.Control.setVisible(app, false, "opt5");
    util.Control.setVisible(app, false, "grp1");

    var vcGrp1 = app.lookup("grp1").getLayout();

    if(sSrvcExcnBizChcPsbltyYn == "Y") {
        util.Control.setVisible(app, true, "opt5");
        util.Control.setVisible(app, true, "grp1");

//        vcGrp1.setColumnVisible(0, true);
//        vcGrp1.setColumnVisible(1, false);
//
//        var grpFormLot = app.lookup("grp28").getLayout();    
//            grpFormLot.setUseColumnShade(8, true);
    }
}

function setDsCaseExcnRowCnt() {

    app.lookup("comGridTitle6").setAppProperty("rowCount", 0);
    app.lookup("comGridTitle6").setAppProperty("rowCount", app.lookup("dsCaseExcnList").getRowCount());
}

function setDsProgMainRowCnt() {

    app.lookup("comGridTitle20").setAppProperty("rowCount", 0);
    app.lookup("comGridTitle20").setAppProperty("rowCount", util.Grid.getRowCount(app, "grdExcnProgMainList"));
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){

//    app.focus(app.lookup("comsearchinput2"));

    if(ValueUtil.isNull(untTaskwk)) {
        untTaskwk = untTaskwkSeCd;
    }

    if(untTaskwk == "U09" || untTaskwk == "U10") {
        util.Grid.showColumn(app, "grdCaseExcnList", "ATEND_PRECON");
    }

    app.lookup("grpCaseExcnList").redraw();

    app.focus(app.lookup("cmntimeinput2"));
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrdCaseExcnListSelectionChange(e){

    //프로그램 목록조회
    var rowCnt = util.Grid.getRowCount(app, "grdCaseExcnList");

    if(0 < rowCnt) {
        var selIdx  = util.Grid.getIndex(app, "grdCaseExcnList");

        resrceNo = util.DataSet.getValue(app, "dsCaseExcnList", selIdx, "RESRCE_NO");
        pvsnNo   = util.DataSet.getValue(app, "dsCaseExcnList", selIdx, "SRVC_PVSN_NO");
        svcType  = util.DataSet.getValue(app, "dsCaseExcnList", selIdx, "SRVC_TYPE_SE_CD");
        var resrceLclas    = util.DataSet.getValue(app, "dsCaseExcnList", selIdx, "SRVC_RESRCE_LCLAS_SE_CD");

        // 2023.04.11[응용3팀-이상훈] 프로그램(SRVC_TYPE_SE_CD:"04") 중 상담자원(SRVC_RESRCE_LCLAS_SE_CD:"01") 제외
        if(svcType == "04" && resrceLclas != "01") {
            setFilterProgrmDs();

            //util.Control.setReadOnly(app, false, ["grpCaseExcnDetail", "grpCaseExcnAtcmfl"]);
            util.Control.setReadOnly(app, false, ["grpCaseExcnDetail"]);
            
            /* 2023-03-08 응용3팀외 프로그램 서비스유형 프로그램 선택시 하단 프로그램/담당자 입력 그리드 visible false*/ 
            if(untTaskwk == "U09" || untTaskwk == "U10"){
                util.Control.setVisible (app, true , "grpExcnProgMainList");
                setDsProgMainRowCnt();
                util.Control.redraw(app, "grpExcnProgMainList");
            }
            util.Control.redraw(app, "grpCaseExcnList");
            util.Control.redraw(app, "grpCaseExcnDetail");
            //util.Control.redraw(app, "grpCaseExcnAtcmfl");
            

        } else {
            util.Control.setVisible(app, false, "grpExcnProgMainList");
            util.Control.redraw(app, "grpExcnProgMainList");
        }

        /* 2022.11.18
         * U02(청소년상담복지센터), U04(청소년쉼터) 단위업무일 경우 선택한 index의 RESRCE_NO(자원번호), SRVC_PVSN_NO(서비스제공번호) 전달 - 이명상 이사 요청
         */
        if(untTaskwk == "U02" || untTaskwk == "U04") {
            sendData(selIdx);
        }
        
    }
    
    // 실행서비스 세부사업 목록 filter적용
    var grdCaseExcnList = app.lookup("grdCaseExcnList");
    var nRow = grdCaseExcnList.getSelectedRowIndex();
    var srvcPvsnNo = grdCaseExcnList.getDataRow(nRow).getValue("SRVC_PVSN_NO");
    var resrceNo = grdCaseExcnList.getDataRow(nRow).getValue("RESRCE_NO");
    app.lookup("dsExcnSrvcBizClList").setFilter("SRVC_PVSN_NO == '" + srvcPvsnNo +"' && RESRCE_NO == '" + resrceNo + "'");
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdCaseExcnListCellClick(e){

    //프로그램 목록조회
//    var rowCnt = util.Grid.getRowCount(app, "grdCaseExcnList");
//    
//    console.log(e.cellIndex);
//
//    if(0 < rowCnt) {
//        var selIdx = util.Grid.getIndex(app, "grdCaseExcnList");
//
//        resrceNo = util.DataSet.getValue(app, "dsCaseExcnList", selIdx, "RESRCE_NO");
//        pvsnNo   = util.DataSet.getValue(app, "dsCaseExcnList", selIdx, "SRVC_PVSN_NO");
//        svcType  = util.DataSet.getValue(app, "dsCaseExcnList", selIdx, "SRVC_TYPE_SE_CD");
//
//        if(svcType == "04") {
//            setFilterProgrmDs();
//            
//            util.Control.setReadOnly(app, false, ["grpCaseExcnDetail", "grpCaseExcnAtcmfl"]);
//            util.Control.setVisible (app, true , "grpExcnProgMainList");
//            
//            setDsProgMainRowCnt();
//
//            util.Control.redraw(app, "grpCaseExcnList");
//            util.Control.redraw(app, "grpCaseExcnDetail");
//            util.Control.redraw(app, "grpCaseExcnAtcmfl");
//            util.Control.redraw(app, "grpExcnProgMainList");
//
//        } else {
//            util.Control.setVisible(app, false, "grpExcnProgMainList");
//            util.Control.redraw(app, "grpExcnProgMainList");
//        }
//    }
    if(app.lookup("grdCaseExcnList").readOnly){
        if(e.cellIndex == 14){ // 첨부파일
            readOnlyFilePop();
        }
    }
    onGrdCaseExcnListSelectionChange();

    if(e.columnName == "ATEND_PRECON") {
        onBtn1Click();
    }
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 실행목록
 */
function onComBtnGrid5Insert(e){

    //제공목록 행추가
    var selIdx = util.Grid.getIndex(app, "grdCaseExcnList");

    var keyIdx = app.lookup("dsCaseExcnList").getMax("CASE_EXCN_ROW_INDEX");
    if(ValueUtil.isNull(keyIdx)) {
        keyIdx = 1;
    } else {
        keyIdx = keyIdx + 1;
    }

    util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "REG_DT"                     , vsToday);
    util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "CASE_MNG_NO"                , sCaseMngNo);              //사례관리번호
    util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "CASE_MNG_ODRNO"             , sCaseMngOdrno);           //사례관리차수
    util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "PIC_NM"                     , sUserNm);                 //종사자명
    util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "PIC_NO"                     , sUserNo);                 //종사자번호
    util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "TKCG_INST_NO"               , sInstNo);                 //기관번호
    util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "TKCG_INST_NM"               , sInstNm);                 //기관명
    util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "SRVC_EXCN_BIZ_CHC_PSBLTY_YN", sSrvcExcnBizChcPsbltyYn); //서비스실행사업선택가능여부
    util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "SRVC_GR_PVSN_YN"            , "N");                     //서비스집단제공여부
    util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "CASE_EXCN_ROW_INDEX"        , keyIdx);
    util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "ATEND_PRECON"               , "출석현황");
    util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "FILE_CNT"               , "저장 후 확인");

    util.Control.setValue(app, "ipbExcnPicNm"  , sUserNm);
    util.Control.setValue(app, "ipbExcnInstNm" , sInstNm);

    setDsCaseExcnRowCnt();

    app.lookup("cmnDaterangePicker1").visible = true;    

    //util.Control.setReadOnly(app, false, ["grpCaseExcnDetail", "grpCaseExcnAtcmfl"]);
    util.Control.setReadOnly(app, false, ["grpCaseExcnDetail"]);

    var dsSrvcExcnBizTrgtList = app.lookup("dsSrvcExcnBizTrgtList");
    if(dsSrvcExcnBizTrgtList.getRowCount() == 1){
        app.lookup("cmbSrvcExcnBiz").selectItem(0);
    }

    util.Control.redraw(app, "grpCaseExcnDetail");
    //util.Control.redraw(app, "grpCaseExcnAtcmfl");
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid5Delete(e){

    var comBtnGrid5 = e.control;

    if(util.Grid.getRowCount(app, "grdCaseExcnList") == 0) {
        util.Control.setVisible (app, false, "grpExcnProgMainList");
        util.Control.setReadOnly(app, true,  "grpCaseExcnDetail");

        util.Control.redraw(app, "grpExcnProgMainList");
        util.Control.redraw(app, "grpCaseExcnDetail");
    }

    setDsCaseExcnRowCnt();
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 * 실행목록
 */
function onComBtnGrid5BeforeDelete(e){

    var comBtnGrid5 = e.control;

    var nIdx = util.Grid.getIndex(app, "grdCaseExcnList");

    var sSrvcGrPvsnYn = util.Grid.getCellValue(app, "grdCaseExcnList", "SRVC_GR_PVSN_YN"  , nIdx); //서비스집단제공여부
    if(sSrvcGrPvsnYn == "Y") {
        util.Msg.alert(app, "집단서비스는 '집단서비스등록'에서 삭제 해주시기 바랍니다.");
        return false;
    }
    
    var sUnregiCaseYn = util.Grid.getCellValue(app, "grdCaseExcnList", "UNREGI_CASE_YN"  , nIdx); //서비스집단제공여부
    if(sUnregiCaseYn == "Y" && sUserNo != "EN2023022300012") { // 점검 후 삭제
        util.Msg.alert(app, "미등록사례는 '미등록사례지원'에서 삭제 해주시기 바랍니다.");
        return false;
    }

    var sEndDate      = util.Grid.getCellValue(app, "grdCaseExcnList", "SRVC_PVSN_END_YMD", nIdx); //서비스제공종료일자
    var bCheckVal = true;

    if(!ValueUtil.isNull(sEndDate)) {
        if(!ValueUtil.isNull(sDdlnCrtrYmd)) {

            //1.마감기준일자 vs 당일 비교
            if(sDdlnCrtrYmd > vsToday) {
                if(sEndDate.substring(0,6) < sDdlnYm) {
                    bCheckVal = false;
                }
            } else {
                if(sEndDate.substring(0,6) <= sDdlnYm) {
                    bCheckVal = false;
                }
            }

            if(util.Grid.getRowState(app, "grdCaseExcnList", nIdx) != cpr.data.tabledata.RowState.INSERTED) {
                if(!bCheckVal) {
                    util.Msg.alert(app, "월마감이 완료되어 삭제가 불가능합니다.");
                    return false;
                }
            }
        }
    }

    var sCaseMngNo    = util.Grid.getCellValue(app, "grdCaseExcnList", "CASE_MNG_NO"        , nIdx); //사례관리번호
    var sCaseMngOdrno = util.Grid.getCellValue(app, "grdCaseExcnList", "CASE_MNG_ODRNO"     , nIdx); //사례관리차수
    var sSrvcPvsnNo   = util.Grid.getCellValue(app, "grdCaseExcnList", "SRVC_PVSN_NO"       , nIdx); //서비스제공번호
    var sResrceNo     = util.Grid.getCellValue(app, "grdCaseExcnList", "RESRCE_NO"          , nIdx); //자원번호
    var sRowIdx       = util.Grid.getCellValue(app, "grdCaseExcnList", "CASE_EXCN_ROW_INDEX", nIdx);

//    if(util.Grid.getRowState(app, "grdCaseExcnList", nIdx) == cpr.data.tabledata.RowState.INSERTED) {
        for(var i=util.Grid.getRowCount(app, "grdExcnProgMainList"); i>=0; i--) {
            if(util.Grid.getCellValue(app, "grdExcnProgMainList", "CASE_MNG_NO"        , i) == sCaseMngNo    &&
               util.Grid.getCellValue(app, "grdExcnProgMainList", "CASE_MNG_ODRNO"     , i) == sCaseMngOdrno &&
               util.Grid.getCellValue(app, "grdExcnProgMainList", "SRVC_PVSN_NO"       , i) == sSrvcPvsnNo   &&
               util.Grid.getCellValue(app, "grdExcnProgMainList", "RESRCE_NO"          , i) == sResrceNo     &&
               util.Grid.getCellValue(app, "grdExcnProgMainList", "CASE_EXCN_ROW_INDEX", i) == sRowIdx) {
                util.Grid.deleteRow(app, "grdExcnProgMainList", i);
            }
        }
//    }

    setDsProgMainRowCnt();

    app.lookup("grpExcnProgMainList").redraw();    
}

/*
 * 사용자 정의 컨트롤에서 beforeRestore 이벤트 발생 시 호출.
 * 취소버튼 클릭전 호출 이벤트(행 취소전에 체크할 비지니스 로직이 있는 경우 사용)
 * 실행목록
 */
function onComBtnGrid5BeforeRestore(e){

    var comBtnGrid5 = e.control;

    var nIdx          = util.Grid.getIndex(app, "grdCaseExcnList");
    var sSrvcTypeSeCd = util.Grid.getCellValue(app, "grdCaseExcnList", "SRVC_TYPE_SE_CD", nIdx);
    var sRowState     = util.Grid.getRowState(app, "grdCaseExcnList", nIdx);

//    if(sSrvcTypeSeCd == "04" && sRowState == cpr.data.tabledata.RowState.DELETED) {
    if(sSrvcTypeSeCd == "04") {
//        for(var i=0; i<util.Grid.getRowCount(app, "grdExcnProgMainList"); i++) {
        for(var i=util.Grid.getRowCount(app, "grdExcnProgMainList"); i>=0; i--) {
            util.Grid.revertRowData(app, "grdExcnProgMainList", i);
        }
    }

    setDsProgMainRowCnt();

//    app.lookup("dsCaseExcnList").revertRow(nIdx);

    app.lookup("grpExcnProgMainList").redraw();
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 프로그램목록
 */
function onComBtnGrid20Insert(e){
    e.preventDefault();
    
    if (app.lookup("grdCaseExcnList").getSelectedRow().getValue("APRV_STTS_SE_CD") != "2"){
        util.Msg.alert(app,"자원변경요청이 승인되지 않았습니다.\n자원 승인을 먼저 진행해 주세요.");
        return;
    }

    var excnSelIdx   = util.Grid.getIndex(app, "grdCaseExcnList");
    var resrceNo = util.DataSet.getValue(app, "dsCaseExcnList", excnSelIdx, "RESRCE_NO");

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
            if(ValueUtil.isNull(pvsnNo)) {
                pvsnNo = util.DataSet.getValue(app, "dsCaseExcnList", excnSelIdx, "SRVC_PVSN_NO");
            }
            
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
            	app.lookup("grdExcnProgMainList").insertRowData(0, false, voReturnVal)
            	
                util.DataSet.setValue(app, "dsProgramList", 0, "CASE_MNG_NO"   , sCaseMngNo);    //사례관리번호
                util.DataSet.setValue(app, "dsProgramList", 0, "CASE_MNG_ODRNO", sCaseMngOdrno); //사례관리차수
                util.DataSet.setValue(app, "dsProgramList", 0, "SRVC_PVSN_NO"  , pvsnNo);        //서비스제공번호
                
                if(util.Grid.getRowState(app, "grdCaseExcnList", excnSelIdx) == cpr.data.tabledata.RowState.INSERTED) {
                    util.DataSet.setValue(app, "dsProgramList", 0, "CASE_EXCN_ROW_INDEX", util.Grid.getCellValue(app, "grdCaseExcnList", "CASE_EXCN_ROW_INDEX", excnSelIdx));
                }
            }
            setDsProgMainRowCnt();
            util.Control.redraw(app, "grpExcnProgMainList");
        }        
    }, voInitValue);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 * 자원제공서비스명 팝업 호출
 */
function onComsearchinput2Search(e){

    if(0 < util.Grid.getRowCount(app, "grdCaseExcnList")){
        var voInitValue = {"SRVC_YR" : vsToday.substring(0,4),
                            "SRVC_EXCN_BIZ_CHC_PSBLTY_YN" : sSrvcExcnBizChcPsbltyYn};

        //자원조회
        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/srvcResrcePop", "자원제공서비스분류 검색", 1280, 610, function(e){

            //콜백함수
            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                var selIdx = util.Grid.getIndex(app, "grdCaseExcnList");

                util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "RESRCE_NO"         , voReturnVal["RESRCE_NO"]);        //자원번호
                util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "RESRCE_NM"         , voReturnVal["PVSN_RESRCE_NM"]);   //자원제공서비스명 
                util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "SRVC_PVSN_BGNG_YMD", voReturnVal["PVSN_BGNG_YMD"]);    //제공시작일자
                //util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "SRVC_PVSN_END_YMD" , voReturnVal["PVSN_END_YMD"]);     //제공종료일자
                util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "RSFR_INST_NO"      , voReturnVal["RSFR_INST_NO"]);     //자원제공주체번호
                util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "RSFR_INST_NM"      , voReturnVal["RSFR_INST_NM"]);     //자원제공주체명
                util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "SRVC_TYPE_SE_CD"   , voReturnVal["SRVC_TYPE_SE_CD"]);  //서비스유형구분코드
                util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "SRVC_GR_PVSN_YN"   , "N");                             //서비스집단제공여부
                // 2023.04.11[응용3팀-이상훈] 상담자원 구분을 위한 리턴 값 추가
                util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "SRVC_RESRCE_LCLAS_SE_CD", voReturnVal["SRVC_RESRCE_LCLAS_SE_CD"]);//서비스자원대분류구분코드

                resrceNo = voReturnVal["RESRCE_NO"];

                if(sSrvcExcnBizChcPsbltyYn != "Y") {
                    util.DataSet.setValue(app, "dsCaseExcnList", selIdx, "SRVC_EXCN_BIZ_NM", voReturnVal["SRVC_EXCN_BIZ_NM"]); //서비스실행사업명                    
                }


             /* 2023-02-10 응용3팀외 프로그램 서비스유형 프로그램 선택시 하단 프로그램/담당자 입력 그리드 visible false*/
             // 2023.04.11[응용3팀-이상훈] 프로그램(SRVC_TYPE_SE_CD:"04") 중 상담자원(SRVC_RESRCE_LCLAS_SE_CD:"01") 제외
             if(untTaskwk == "U09" || untTaskwk == "U10"){  
                    if(voReturnVal["SRVC_TYPE_SE_CD"] == "04" && voReturnVal["SRVC_RESRCE_LCLAS_SE_CD"] != "01") {
                        
                        util.DataMap.setValue(app, "dmSearch", "RESRCE_NO"     , resrceNo);
                        util.DataMap.setValue(app, "dmSearch", "SRVC_PVSN_NO"  , "");
                        util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO"   , sCaseMngNo);
                        util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO", sCaseMngOdrno);
    
                        util.DataSet.clear(app, "dsExcnProgramList");
    
                        //조회 서브미션 호출
                        util.Submit.send(app, "subDetailList", function(pbSuccess) {
                            if (pbSuccess) {
                                //조회되었습니다.
                                util.Msg.notify(app, "INF-M001");
    
                                var dsExcnProgramList = app.lookup("dsExcnProgramList");
    
                                for(var i=0; i<dsExcnProgramList.getRowCount(); i++) {
                                    var iDataRow = app.lookup("dsProgramList").addRowData(dsExcnProgramList.getRowData(i));
    
                                    if(util.Grid.getRowState(app, "grdCaseExcnList", selIdx) == cpr.data.tabledata.RowState.INSERTED) {
                                        app.lookup("dsProgramList").setValue(iDataRow.getIndex(), "CASE_EXCN_ROW_INDEX", util.Grid.getCellValue(app, "grdCaseExcnList", "CASE_EXCN_ROW_INDEX", selIdx));
                                    }
                                }
                            }
                        });
                    }
                    onCmbServiceTypeSelectionChange();
                }

                util.Control.redraw(app, "grpCaseExcnList");
                util.Control.redraw(app, "grpCaseExcnDetail");
                //util.Control.redraw(app, "grpCaseExcnAtcmfl");

                /* 2022.11.18
                 * U02(청소년상담복지센터), U04(청소년쉼터) 단위업무일 경우 선택한 RESRCE_NO(자원번호) 전달 - 이명상 이사 요청
                 */
                //console.log("자원번호 : " + resrceNo);
        
                if(untTaskwk == "U02" || untTaskwk == "U04") {
                    sendData(selIdx);
                }
            }

        }, voInitValue);
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e){
    
    if (app.lookup("grdCaseExcnList").getSelectedRow().getValue("APRV_STTS_SE_CD") != "2"){
        util.Msg.alert(app,"자원변경요청이 승인되지 않았습니다.\n자원 승인을 먼저 진행해 주세요.");
        return;
    }

    var selIdx   = util.Grid.getIndex(app, "grdCaseExcnList");
    var resrceNo = util.DataSet.getValue(app, "dsCaseExcnList", selIdx, "RESRCE_NO");

    var voInitValue = {"RESRCE_NO" : resrceNo};
    var voDataSet   = app.lookup("dsProgramList");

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

            var selIdx = util.Grid.getIndex(app, "grdExcnProgMainList");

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
            util.DataSet.setValue(app, "dsProgramList", selIdx, "LCTRE_BGNG_YMD"         , voReturnVal["LCTRE_BGNG_YMD"]);          //프로그램시작일자    
            util.DataSet.setValue(app, "dsProgramList", selIdx, "LCTRE_END_YMD"          , voReturnVal["LCTRE_END_YMD"]);           //프로그램종료일자    
            util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_SUM_HR"          , voReturnVal["PROGRM_SUM_HR"]);           //프로그램합계시간    
            util.DataSet.setValue(app, "dsProgramList", selIdx, "DEL_YN"                 , voReturnVal["DEL_YN"]);                  //삭제여부

            util.Control.redraw(app, "grpExcnProgMainList");
        }        
    }, voInitValue);
}

/*
 * "계획불러오기" 버튼(btnCallPlanHstr)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCallPlanHstrClick(e){

    var detailUrl   = "app/itgcm/bizcmmns/popup/planHstrPop";
    var datailTitle = "서비스제공계획이력 불러오기";
    var voInitValue = {"CASE_MNG_NO" : sCaseMngNo, "CASE_MNG_ODRNO" : sCaseMngOdrno, 
                        "SRVC_EXCN_BIZ_CHC_PSBLTY_YN" : sSrvcExcnBizChcPsbltyYn};

    util.Dialog.open(app, detailUrl, datailTitle, 1200, 560, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if (!ValueUtil.isNull(voReturnVal)) {
            //app.lookup("dsCaseExcnList").clear();

            if(voReturnVal.length > 0) {
                util.Control.setReadOnly(app, false, "grpCaseExcnDetail"); 
            }
            app.lookup("cmnDaterangePicker1").visible = true;
            for(var i=0; i<voReturnVal.length; i++) {
                var cnt = util.Grid.getRowCount(app, "grdCaseExcnList");

                app.lookup("dsCaseExcnList").insertRow(cnt);

                app.lookup("dsCaseExcnList").setValue(cnt, "RESRCE_NO"                  , voReturnVal[i]["RESRCE_NO"]);              //자원번호
                app.lookup("dsCaseExcnList").setValue(cnt, "RESRCE_NM"                  , voReturnVal[i]["RESRCE_NM"]);              //자원명
                app.lookup("dsCaseExcnList").setValue(cnt, "RSFR_INST_NM"               , voReturnVal[i]["RSFR_INST_NM"]);           //자원제공주체명
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_TYPE_SE_CD"            , voReturnVal[i]["SRVC_TYPE_SE_CD"]);        //서비스유형구분
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_PLAN_NO"          , voReturnVal[i]["SRVC_PVSN_PLAN_NO"]);      //서비스제공계획번호
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_TTL_NM"           , voReturnVal[i]["SRVC_GOAL_TTL_NM"]);       //서비스제공제목명
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_CN"               , voReturnVal[i]["SRVC_GOAL_CN"]);           //서비스제공내용
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_BGNG_YMD"         , voReturnVal[i]["PVSN_PRNMNT_BGNG_YMD"]);   //제공예정시작일자
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_END_YMD"          , voReturnVal[i]["PVSN_PRNMNT_END_YMD"]);    //제공예정종료일자
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_BGNG_HR"          , voReturnVal[i]["PVSN_PRNMNT_BGNG_HR"]);    //제공예정시작시간
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_END_HR"           , voReturnVal[i]["PVSN_PRNMNT_END_HR"]);     //제공예정종료시간
                app.lookup("dsCaseExcnList").setValue(cnt, "PIC_NO"                     , voReturnVal[i]["PIC_NO"]);                 //담당자번호
                app.lookup("dsCaseExcnList").setValue(cnt, "PIC_NM"                     , voReturnVal[i]["PIC_NM"]);                 //담당자명
                app.lookup("dsCaseExcnList").setValue(cnt, "TKCG_INST_NO"               , voReturnVal[i]["TKCG_INST_NO"]);           //담당기관번호
                app.lookup("dsCaseExcnList").setValue(cnt, "TKCG_INST_NM"               , voReturnVal[i]["TKCG_INST_NM"]);           //담당기관명
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_EXCN_BIZ_NO"           , sSrvcExcnBizChcPsbltyYn == "Y" ? voReturnVal[i]["SRVC_EXCN_BIZ_NO"] : ""); //서비스실행사업번호
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_EXCN_BIZ_NM"           , sSrvcExcnBizChcPsbltyYn == "Y" ? voReturnVal[i]["SRVC_EXCN_BIZ_NM"] : ""); //서비스실행사업명
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_EXCN_BIZ_CHC_PSBLTY_YN", sSrvcExcnBizChcPsbltyYn);                  //서비스실행사업선택가능여부
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_GR_PVSN_YN"            , "N");                                      //서비스집단제공여부
                app.lookup("dsCaseExcnList").setValue(cnt, "REG_DT"                     , vsToday);                                  //등록일자
                app.lookup("dsCaseExcnList").setValue(cnt, "CASE_MNG_NO"                , sCaseMngNo);                               //사례관리번호
                app.lookup("dsCaseExcnList").setValue(cnt, "CASE_MNG_ODRNO"             , sCaseMngOdrno);                            //사례관리차수
                app.lookup("dsCaseExcnList").setValue(cnt, "ATEND_PRECON"               , "출석현황");
                // 2023.04.11[응용3팀-이상훈] 상담자원 구분을 위해 리턴값 추가
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_RESRCE_LCLAS_SE_CD"    , voReturnVal[i]["SRVC_RESRCE_LCLAS_SE_CD"]);//서비스자원대분류구분코드

                var keyIdx = app.lookup("dsCaseExcnList").getMax("CASE_EXCN_ROW_INDEX");
                if(ValueUtil.isNull(keyIdx)) {
                    keyIdx = 1;
                } else {
                    keyIdx = keyIdx + 1;
                }
                app.lookup("dsCaseExcnList").setValue(cnt, "CASE_EXCN_ROW_INDEX"        , keyIdx);
                
                // 2023.04.11[응용3팀-이상훈] 프로그램(SRVC_TYPE_SE_CD:"04") 중 상담자원(SRVC_RESRCE_LCLAS_SE_CD:"01") 제외
                if(voReturnVal[i]["SRVC_TYPE_SE_CD"] == "04" && voReturnVal[i]["SRVC_RESRCE_LCLAS_SE_CD"] != "01") {
                    util.DataMap.setValue(app, "dmSearch", "RESRCE_NO"     , voReturnVal[i]["RESRCE_NO"]);
                    util.DataMap.setValue(app, "dmSearch", "SRVC_PVSN_NO"  , "");
                    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO"   , sCaseMngNo);
                    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO", sCaseMngOdrno);

                    util.DataSet.clear(app, "dsExcnProgramList");

                    //조회 서브미션 호출
                    util.Submit.send(app, "subDetailList", function(pbSuccess) {
                        if (pbSuccess) {
                            //조회되었습니다.
                            util.Msg.notify(app, "INF-M001");

                            var dsExcnProgramList = app.lookup("dsExcnProgramList");
                            for(var i=0; i<dsExcnProgramList.getRowCount(); i++) {
                                var iDataRow = app.lookup("dsProgramList").addRowData(dsExcnProgramList.getRowData(i));

                                app.lookup("dsProgramList").setValue(iDataRow.getIndex(), "CASE_EXCN_ROW_INDEX", keyIdx);
                            }
                        }
                    });
                }
            }

            setDsCaseExcnRowCnt();

            util.Control.redraw(app, "grpCaseExcnList");
            util.Control.redraw(app, "grpCaseExcnDetail");
            //util.Control.redraw(app, "grpCaseExcnAtcmfl");

            util.Grid.selectRow(app, "grdCaseExcnList", 0, false);

            if(untTaskwk == "U02" || untTaskwk == "U04") {
                sendData(0);    
            }

//            onGrdCaseExcnListCellClick();
            onGrdCaseExcnListSelectionChange();
        }
    }, voInitValue);
}

/*
 * "실행불러오기" 버튼(btnCallExcnHstr)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCallExcnHstrClick(e){

    var detailUrl   = "app/itgcm/bizcmmns/popup/excnHstrPop";
    var datailTitle = "서비스제공이력 불러오기";
    var voInitValue = {"CASE_MNG_NO" : sCaseMngNo, "CASE_MNG_ODRNO" : sCaseMngOdrno,
                        "SRVC_EXCN_BIZ_CHC_PSBLTY_YN" : sSrvcExcnBizChcPsbltyYn};

    util.Dialog.open(app, detailUrl, datailTitle, 1200, 560, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if (!ValueUtil.isNull(voReturnVal)) {
            //app.lookup("dsCaseExcnList").clear();
            
            if(voReturnVal.length > 0) {
                util.Control.setReadOnly(app, false, "grpCaseExcnDetail"); 
            }

            for(var i=0; i<voReturnVal.length; i++) {
                var cnt = util.Grid.getRowCount(app, "grdCaseExcnList");

                app.lookup("dsCaseExcnList").insertRow(cnt);

                app.lookup("dsCaseExcnList").setValue(cnt, "RESRCE_NO"                  , voReturnVal[i]["RESRCE_NO"]);             //자원번호
                app.lookup("dsCaseExcnList").setValue(cnt, "RESRCE_NM"                  , voReturnVal[i]["RESRCE_NM"]);             //자원명
                app.lookup("dsCaseExcnList").setValue(cnt, "RSFR_INST_NM"               , voReturnVal[i]["RSFR_INST_NM"]);          //자원제공주체명
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_PLAN_NO"          , voReturnVal[i]["SRVC_PVSN_PLAN_NO"]);     //서비스제공계획번호
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_TYPE_SE_CD"            , voReturnVal[i]["SRVC_TYPE_SE_CD"]);       //서비스유형구분
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_MTHD_SE_CD"       , voReturnVal[i]["SRVC_PVSN_MTHD_SE_CD"]);  //서비스제공방법구분코드
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_TTL_NM"           , voReturnVal[i]["SRVC_PVSN_TTL_NM"]);      //서비스제공제목명
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_CN"               , voReturnVal[i]["SRVC_PVSN_CN"]);          //서비스제공내용
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_BGNG_YMD"         , voReturnVal[i]["SRVC_PVSN_BGNG_YMD"]);    //서비스제공시작일자
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_END_YMD"          , voReturnVal[i]["SRVC_PVSN_END_YMD"]);     //서비스제공종료일자
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_BGNG_HR"          , voReturnVal[i]["SRVC_PVSN_BGNG_HR"]);     //서비스제공시작시간
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_END_HR"           , voReturnVal[i]["SRVC_PVSN_END_HR"]);      //서비스제공종료시간
                app.lookup("dsCaseExcnList").setValue(cnt, "PIC_NO"                     , voReturnVal[i]["PIC_NO"]);                //담당자번호
                app.lookup("dsCaseExcnList").setValue(cnt, "PIC_NM"                     , voReturnVal[i]["PIC_NM"]);                //담당자명
                app.lookup("dsCaseExcnList").setValue(cnt, "TKCG_INST_NO"               , voReturnVal[i]["TKCG_INST_NO"]);          //담당기관번호
                app.lookup("dsCaseExcnList").setValue(cnt, "TKCG_INST_NM"               , voReturnVal[i]["TKCG_INST_NM"]);          //담당기관명
                app.lookup("dsCaseExcnList").setValue(cnt, "PETBC_SE_CD"                , voReturnVal[i]["PETBC_SE_CD"]);           //피상담자구분코드
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_YN"               , voReturnVal[i]["SRVC_PVSN_YN"]);          //서비스제공여부
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_PVSN_RESULT_CN"        , voReturnVal[i]["SRVC_PVSN_RESULT_CN"]);   //서비스제공결과내용
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_EXCN_BIZ_NO"           , sSrvcExcnBizChcPsbltyYn == "Y" ? voReturnVal[i]["SRVC_EXCN_BIZ_NO"] : ""); //서비스실행사업번호
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_EXCN_BIZ_NM"           , sSrvcExcnBizChcPsbltyYn == "Y" ? voReturnVal[i]["SRVC_EXCN_BIZ_NM"] : ""); //서비스실행사업명
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_EXCN_BIZ_CHC_PSBLTY_YN", sSrvcExcnBizChcPsbltyYn);                 //서비스실행사업선택가능여부
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_GR_PVSN_YN"            , "N");                                     //서비스집단제공여부
//                app.lookup("dsCaseExcnList").setValue(cnt, "ATFINO"                     , voReturnVal[i]["ATFINO"]);                //첨부파일번호
                app.lookup("dsCaseExcnList").setValue(cnt, "REG_DT"                     , vsToday);                                 //등록일자
                app.lookup("dsCaseExcnList").setValue(cnt, "CASE_MNG_NO"                , sCaseMngNo);                              //사례관리번호
                app.lookup("dsCaseExcnList").setValue(cnt, "CASE_MNG_ODRNO"             , sCaseMngOdrno);                           //사례관리차수
                app.lookup("dsCaseExcnList").setValue(cnt, "ATEND_PRECON"               , "출석현황");
                // 2023.04.11[응용3팀-이상훈] 상담자원 구분을 위해 리턴값 추가
                app.lookup("dsCaseExcnList").setValue(cnt, "SRVC_RESRCE_LCLAS_SE_CD"    , voReturnVal[i]["SRVC_RESRCE_LCLAS_SE_CD"]);//서비스자원대분류구분코드

                var keyIdx = app.lookup("dsCaseExcnList").getMax("CASE_EXCN_ROW_INDEX");
                if(ValueUtil.isNull(keyIdx)) {
                    keyIdx = 1;
                } else {
                    keyIdx = keyIdx + 1;
                }
                app.lookup("dsCaseExcnList").setValue(cnt, "CASE_EXCN_ROW_INDEX"        , keyIdx);

                // 2023.04.11[응용3팀-이상훈] 프로그램(SRVC_TYPE_SE_CD:"04") 중 상담자원(SRVC_RESRCE_LCLAS_SE_CD:"01") 제외
                if(voReturnVal[i]["SRVC_TYPE_SE_CD"] == "04" && voReturnVal[i]["SRVC_RESRCE_LCLAS_SE_CD"] != "01") {
                    util.DataMap.setValue(app, "dmSearch", "RESRCE_NO"     , voReturnVal[i]["RESRCE_NO"]);
                    util.DataMap.setValue(app, "dmSearch", "SRVC_PVSN_NO"  , "");
                    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO"   , sCaseMngNo);
                    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO", sCaseMngOdrno);

                    util.DataSet.clear(app, "dsExcnProgramList");

                    //조회 서브미션 호출
                    util.Submit.send(app, "subDetailList", function(pbSuccess) {
                        if (pbSuccess) {
                            //조회되었습니다.
                            util.Msg.notify(app, "INF-M001");

                            var dsExcnProgramList = app.lookup("dsExcnProgramList");
                            for(var i=0; i<dsExcnProgramList.getRowCount(); i++) {
                                var iDataRow = app.lookup("dsProgramList").addRowData(dsExcnProgramList.getRowData(i));

                                app.lookup("dsProgramList").setValue(iDataRow.getIndex(), "CASE_EXCN_ROW_INDEX", keyIdx);
                            }
                        }
                    });
                }
            }

            setDsCaseExcnRowCnt();

            util.Control.redraw(app, "grpCaseExcnList");
            util.Control.redraw(app, "grpCaseExcnDetail");
            //util.Control.redraw(app, "grpCaseExcnAtcmfl");

            util.Grid.selectRow(app, "grdCaseExcnList", 0, false);

            if(untTaskwk == "U02" || untTaskwk == "U04") {
                sendData(0);    
            }

//            onGrdCaseExcnListCellClick();
            onGrdCaseExcnListSelectionChange();
        }
    }, voInitValue);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbServiceTypeSelectionChange(e){

    var cmbServiceType = app.lookup("cmbExcnServiceType");
    var vsSeltVal      = cmbServiceType.value;  
    if (ValueUtil.isNull(app.lookup("grdCaseExcnList").getSelectedRow())){
        util.Control.setVisible(app, false, "grpExcnProgMainList");
        app.lookup("dsProgramList").clearFilter();
        return false;
    }
    var resrceLclas    = app.lookup("grdCaseExcnList").getSelectedRow().getValue("SRVC_RESRCE_LCLAS_SE_CD");

    //if(ValueUtil.isNull(vsSeltVal)) return false;

    // 서비스 유형이 프로그램일 경우
    // 2023.04.11[응용3팀-이상훈] 프로그램(SRVC_TYPE_SE_CD:"04") 중 상담자원(SRVC_RESRCE_LCLAS_SE_CD:"01") 제외
    if (vsSeltVal == "04" && resrceLclas != "01") {
        /* 2023-03-08 응용3팀외 프로그램 서비스유형 프로그램 선택시 하단 프로그램/담당자 입력 그리드 visible false*/
        if(untTaskwk == "U07" || untTaskwk == "U08" || untTaskwk == "U09" || untTaskwk == "U10"){
            util.Control.setVisible(app, true, "grpExcnProgMainList");
    
            setFilterProgrmDs();
    
            setDsProgMainRowCnt();
        }
    } else {
        util.Control.setVisible(app, false, "grpExcnProgMainList");

        app.lookup("dsProgramList").clearFilter();
    }    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSrvcExcnBizSelectionChange(e){

    var cmbSrvcExcnBiz = e.control;

    var objGrd = app.lookup("grdCaseExcnList");
    var rowIdx = objGrd.getSelectedRow().getIndex();

    util.DataSet.setValue(app, "dsCaseExcnList", rowIdx, "SRVC_EXCN_BIZ_NM", cmbSrvcExcnBiz.text); //서비스실행사업명
}

/*
 * "출석현황" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){

    var nIndex = util.Grid.getIndex(app, "grdCaseExcnList");
    var srvcTypeSeCd = util.Grid.getCellValue(app, "grdCaseExcnList", "SRVC_TYPE_SE_CD", nIndex);
    var srvcResrceLclasSeCd = util.Grid.getCellValue(app, "grdCaseExcnList", "SRVC_RESRCE_LCLAS_SE_CD", nIndex);
    
    // 2023.04.11[응용3팀-이상훈] 프로그램(SRVC_TYPE_SE_CD:"04") 중 상담자원(SRVC_RESRCE_LCLAS_SE_CD:"01") 제외
    if(srvcTypeSeCd == "04" && srvcResrceLclasSeCd != '01') {
        
        // 2022.12.12. [응용3팀]이상훈 추가하였습니다.
        if (ValueUtil.isNull(util.Grid.getCellValue(app, "grdCaseExcnList", "SRVC_PVSN_NO"  , nIndex))){
            util.Msg.alert(app, "서비스실행등록을 먼저 진행하셔야 합니다.");
            return false;
        }

        var sendValue = {"SRVC_PVSN_NO"   : util.Grid.getCellValue(app, "grdCaseExcnList", "SRVC_PVSN_NO"  , nIndex),
                         "CASE_MNG_NO"    : util.Grid.getCellValue(app, "grdCaseExcnList", "CASE_MNG_NO"   , nIndex),
                         "CASE_MNG_ODRNO" : util.Grid.getCellValue(app, "grdCaseExcnList", "CASE_MNG_ODRNO", nIndex),
                         "RESRCE_NO"      : util.Grid.getCellValue(app, "grdCaseExcnList", "RESRCE_NO"     , nIndex)};    

        util.Dialog.open(app, "app/subms/preconmng/atendprecon/IndvAtncInfo", "개인 출결 정보", 1280, 335, function() {}, sendValue);        
    }
}

/*
 * 사용자 정의 컨트롤에서 range-before-value-change 이벤트 발생 시 호출.
 * 기간선택 컴포넌트 before-value-change 이벤트 (e.userData["startDate"], e.userData["endDate"])
 * 실행상세_자원제공일자
 */
function onCmnDaterangePicker1RangeBeforeValueChange(e){

    var cmnDaterangePicker1 = e.control;

    var bCheckVal = true;
    var sEndDate  = e.userData["endDate"];

    if(!ValueUtil.isNull(sEndDate)) {
        if(!ValueUtil.isNull(sDdlnCrtrYmd)) {

            //1.마감기준일자 vs 당일 비교
            if(sDdlnCrtrYmd > vsToday) {
                if(sEndDate.substring(0,6) < sDdlnYm) {
                    bCheckVal = false;
                }
            } else {
                if(sEndDate.substring(0,6) <= sDdlnYm) {
                    bCheckVal = false;
                }
            }

            if(!bCheckVal) {
                util.Msg.alert(app, "마감년월[" + sDdlnYm + "]의 마감기준일자[" + sDdlnCrtrYmd + "]를 확인 후 자원제공종료일자를 입력해 주세요.");
                return false;
            }
        }
    }
}

/*
 * "첨부파일" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){

    var btn2 = e.control;

    var nIdx          = util.Grid.getIndex(app, "grdCaseExcnList");
    var sAtfino       = util.Grid.getCellValue(app, "grdCaseExcnList", "ATFINO"         , nIdx); //첨부파일번호
    var sSrvcGrPvsnYn = util.Grid.getCellValue(app, "grdCaseExcnList", "SRVC_GR_PVSN_YN", nIdx); //서비스집단제공여부

    var sAtcmflClNm = "";
    if(sSrvcGrPvsnYn == "Y") {
        sAtcmflClNm = "서비스집단제공"
    } else {
        sAtcmflClNm = "사례실행";
    }

    var initValue = { "atfino"     : sAtfino,
                      "atcmflClNm" : sAtcmflClNm };

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/FileMultiPopup", "파일 멀티 팝업", 680, 340, function(e) {

        var dialog = e.control;

        if (dialog.returnValue != null) {
            var returnValue = dialog.returnValue.atfino;
            util.Grid.setCellValue(app, "grdCaseExcnList", "ATFINO", returnValue, nIdx, false);
        }
    }, initValue);
}


function readOnlyFilePop(){
    var nIdx          = util.Grid.getIndex(app, "grdCaseExcnList");
    var sAtfino       = util.Grid.getCellValue(app, "grdCaseExcnList", "ATFINO"         , nIdx); //첨부파일번호
    var sSrvcGrPvsnYn = util.Grid.getCellValue(app, "grdCaseExcnList", "SRVC_GR_PVSN_YN", nIdx); //서비스집단제공여부

    var sAtcmflClNm = "";
    if(sSrvcGrPvsnYn == "Y") {
        sAtcmflClNm = "서비스집단제공"
    } else {
        sAtcmflClNm = "사례실행";
    }

    var initValue = { "atfino"     : sAtfino,
                      "atcmflClNm" : sAtcmflClNm,
                      "readOnly"   : app.lookup("grdCaseExcnList").readOnly};

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/FileMultiPopup", "파일 멀티 팝업", 680, 340, function(e) {
        
    }, initValue);
}
/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onIpbExcnPicNmSearch(e){
    
    var ipbExcnPicNm = e.control;
    
    var initValue = { "LINK_UNT_TASKWK_SE_CD" : untTaskwk };
    
    if(sMsCrudType != "READ") {

        //종사자(담당자)검색
        util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {

            var dialog = e.control;
            var picIdx = app.lookup("grdCaseExcnList").getSelectedRowIndex();
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                var dsCaseExcnList = app.lookup("dsCaseExcnList");

                for(var i=0; i<dsCaseExcnList.getRowCount(); i++) {
                    var picNo = dsCaseExcnList.getValue(i, "PIC_NO");

                    if(picNo == voReturnVal["FLNM"]) {
                        util.Msg.alert(app, "해당 담당자가 존재합니다.\n다시 선택해주십시요.");
                        return;
                    }
                }

                //리턴값 설정
                dsCaseExcnList.setValue(picIdx, "PIC_NM"      , voReturnVal.getValue("FLNM"));      //종사자명(FLNM_ENCPT)
                dsCaseExcnList.setValue(picIdx, "PIC_NO"      , voReturnVal.getValue("MEMBER_NO")); //종사자번호(MEMBER_NO)
                dsCaseExcnList.setValue(picIdx, "TKCG_INST_NM", voReturnVal.getValue("INST_NM"));   //기관명(INST_NM)
                dsCaseExcnList.setValue(picIdx, "TKCG_INST_NO", voReturnVal.getValue("INST_NO"));   //기관번호(INST_NO)

                util.Control.redraw(app, "grpCaseExcnList");
                util.Control.redraw(app, "grpCaseExcnDetail");
            }
        }, initValue);        
    }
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

            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_YR"                  , voReturnVal["BIZ_YR"]);                   // 사업연도
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_CL_SE_CD"            , voReturnVal["BIZ_CL_SE_CD"]);             // 사업분류구분코드
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_BIZ_CL_NO"     , voReturnVal["EXCN_SRVC_BIZ_CL_NO"]);      // 실행서비스사업분류번호
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "SRVC_BIZ_NM"             , voReturnVal["SRVC_BIZ_NM"]);              // 실행서비스사업분류명
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_DETAIA_BIZ_NO" , voReturnVal["EXCN_SRVC_DETAIA_BIZ_NO"]);  // 실행서비스세부사업번호
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_DETAIA_BIZ_NM" , voReturnVal["EXCN_SRVC_DETAIA_BIZ_NM"]);  // 실행서비스세부사업명
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_BGNG_YMD"            , voReturnVal["BIZ_BGNG_YMD"]);             // 사업연도
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_END_YMD"             , voReturnVal["BIZ_END_YMD"]);              // 사업분류구분코드
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BGT_EXCN_AMT"            , voReturnVal["BGT_EXCN_AMT"]);             // 실행서비스사업분류번호
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "DEL_YN"                  , voReturnVal["DEL_YN"]);                   // 삭제여부

            util.Control.redraw(app, "grdExcnSrvcBizClList");
        }        
    }, voInitValue);
}

/*
 * 사용자 정의 컨트롤에서 beforeInsert 이벤트 발생 시 호출.
 * 신규버튼 클릭전 호출 이벤트(신규 행 추가전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid2BeforeInsert(e){
    var comBtnGrid2 = e.control;
    var selectRow = app.lookup("grdCaseExcnList").getSelectedRowIndex();
    if(selectRow < 0){
        e.preventDefault();
        util.Msg.alert(app, "실행목록을 등록하십시오.");
        return;
    }
    
    var dsCaseExcnList = app.lookup("dsCaseExcnList");
    
    if(ValueUtil.isNull(dsCaseExcnList.getValue(selectRow, "RESRCE_NO"))){
        e.preventDefault();
        util.Msg.alert(app, "실행상세를 등록하십시오.");
        return;
    }
    
    if(ValueUtil.isNull(dsCaseExcnList.getValue(selectRow, "SRVC_PVSN_NO"))){
        e.preventDefault();
        util.Msg.alert(app, "실행목록을 저장 하셔야 등록 가능합니다.\n하단의 '저장'버튼으로 먼저 저장해 주세요.");
        return;
    }
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid2Insert2(e){
    var comBtnGrid2 = e.control;
    var dsCaseExcnList = app.lookup("dsCaseExcnList"); // 서비스 제공
    var selectRow = app.lookup("grdCaseExcnList").getSelectedRowIndex();
    var dsExcnSrvcBizClList = app.lookup("dsExcnSrvcBizClList");
    var grdExcnSrvcBizClList = app.lookup("grdExcnSrvcBizClList");
    var nRow = grdExcnSrvcBizClList.getSelectedRowIndex();
    
    dsExcnSrvcBizClList.setValue(nRow, "SRVC_PVSN_NO",     dsCaseExcnList.getValue(selectRow, "SRVC_PVSN_NO"));
    dsExcnSrvcBizClList.setValue(nRow, "SRVC_PVSN_TTL_NM", dsCaseExcnList.getValue(selectRow, "SRVC_PVSN_TTL_NM"));
    dsExcnSrvcBizClList.setValue(nRow, "CASE_MNG_NO",      sCaseMngNo);
    dsExcnSrvcBizClList.setValue(nRow, "CASE_MNG_ODRNO",   sCaseMngOdrno);
    dsExcnSrvcBizClList.setValue(nRow, "RESRCE_NO",        dsCaseExcnList.getValue(selectRow, "RESRCE_NO"));
    dsExcnSrvcBizClList.setValue(nRow, "RESRCE_NM",        dsCaseExcnList.getValue(selectRow, "RESRCE_NM"));
    util.Control.redraw(app, "grdExcnSrvcBizClList");    
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid2BeforeDelete(e){
    var comBtnGrid2 = e.control;
    var dsExcnSrvcBizClList = app.lookup("dsExcnSrvcBizClList");
    var grdExcnSrvcBizClList = app.lookup("grdExcnSrvcBizClList");
    var nRow = grdExcnSrvcBizClList.getSelectedRowIndex();
    
    if(dsExcnSrvcBizClList.getValue(nRow, "GR_TRGT_SRVC_YN") == "Y"){
        e.preventDefault();
        util.Msg.alert(app, "'집단서비스등록'메뉴에서 등록한 실행서비스 사업분류는\n삭제하실 수 없습니다.");
        return;
    }
}
