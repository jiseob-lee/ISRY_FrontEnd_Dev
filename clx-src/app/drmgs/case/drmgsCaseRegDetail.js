/************************************************
 * @파일명 : drmgsCaseRegDetail.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 6. 18. 오전 11:45:13
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  -디자인: Kim MyeongHee 2022.6.20
 * - 수정 : 2022. 8. 16. Lee.Seung.Yeon
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//오늘날짜 설정
var vsFormat    = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat);
var vsToday     = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10);  // 오늘일자(YYYYMMDD)

var sCaseMngNo    = null;
var sCaseMngOdrno = null;

var sAge          = null; //만나이
var sInsptnTrprYn = "N";  //수검대상자여부

var popMody       = true; // 팝업 수정 가능 여부 
//=================================================================================
// [Function]
//=================================================================================

function callList(poData1, poData2){
    popMody = false;    // 팝업 수정 가능 여부 
    util.DataSet.clear(app, "dsInspSrvyList");
    util.DataSet.clear(app, "dsCaseChupList");
    util.DataSet.clear(app, "dsChupList");
    util.DataSet.clear(app, "dsActvtSafetyMuaiasList");

    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO"    , poData1);
    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO" , poData2);

    sCaseMngNo    = poData1;
    sCaseMngOdrno = poData2;

    util.Submit.send(app, "subList", function(pbSuccess) {

        if (pbSuccess) {

            var vnSeltTabId         = util.Tab.getSelectedId(app, "tab2");
            var sInspSrvyTypeClSeCd = "0" + vnSeltTabId;

            app.lookup("dsInspSrvyList").setFilter("INSP_SRVY_TYPE_CL_SE_CD == '" + sInspSrvyTypeClSeCd + "'"); // 화면 로드 시에는 정서행동특성검사만

            setDsInspSrvyRowCnt();

            if(app.lookup("dsCaseChupList").getRowCount() == 0) {
                app.lookup("dsCaseChupList").addRow();
            }

            onTab1SelectionChange();            

            //건강검진_수검대상자여부 체크
            /*
            app.getHostAppInstance().getAllDataControls().forEach(function(ctrl) {
                if(ctrl.type == "dataset") {
                    if(ctrl.id == "dsDmrgsDetailInfo") {
                        var trprBrthYmd = ctrl.getValue(0, "TRPR_BRTH_YMD");
                        if(!ValueUtil.isNull(trprBrthYmd)) {
                            trprBrthYmd = trprBrthYmd.replace("-", "").replace("-", "");
                            var age = Math.floor(DateUtil.getDiffDay(trprBrthYmd, vsToday) / 365) + 1;

                            setInsptnTrprYn(age, "READ");                            
                        }                        
                    }
                }
            });
            */
            // 위기스크리닝 체크
            var dsCrisisScrenn = app.lookup("dsCrisisScrenn");
            if(dsCrisisScrenn.getValue(0, "CRISIS_SCRENN_YN") == "Y"){
                app.lookup("cbx1").checked = true;
            }
            if(dsCrisisScrenn.getValue(0, "CLIENA_RPT_YN") == "Y"){
                app.lookup("cbx3").checked = true;
            }
            if(dsCrisisScrenn.getValue(0, "OUTHFA_FTSPT_EXPMN_YN") == "Y"){
                app.lookup("cbx5").checked = true;
            }
            if(dsCrisisScrenn.getValue(0, "ETC_CRISIS_SITTN_SGN_YN") == "Y"){
                app.lookup("cbx6").checked = true;
            }
            
            var cmnsinglefileupload = app.lookup("cmnsinglefileupload");
            var atfino = dsCrisisScrenn.getValue(0, "ATFINO");
            if("" != atfino || undefined != atfino) {
                cmnsinglefileupload.setAppProperty("atfino", atfino);
                cmnsinglefileupload.setAppProperty("atcmflClNm", "0");
                cmnsinglefileupload.callAppMethod("getFiles");
            } else {
                cmnsinglefileupload.setAppProperty("atfino", "");
                cmnsinglefileupload.setAppProperty("atcmflClNm", "0");
                cmnsinglefileupload.callAppMethod("getFiles");
            }
            var dsHpeSrvc = app.lookup("dsHpeSrvc");
            if(ValueUtil.isNull(dsHpeSrvc.getValue(0, "EXMN_YMD"))){
                dsHpeSrvc.setValue(0, "EXMN_YMD", vsToday);
            }
            
            var chilTypeSeCd = dsCrisisScrenn.getValue(0, "CHIL_ILTRT_QUSTNB_TYPE_SE_CD");

            //if(ValueUtil.isNull(chilTypeSeCd)){ // 
                app.getHostAppInstance().callAppMethod("getAge");
            //}
            util.Control.redraw(app, "grpData");
        }
    });
}
exports.callList = callList;

function setInsptnTrprYn(poData1, poData2){
    var objDs = app.lookup("dsCaseChupList");
    if(objDs.getRowCount() == 0) {
        objDs.addRow();
    }

    sAge = cpr.utils.Util.toNumber(poData1) - 1; //만나이

    var bChecked = false;
    var sCheckYn = "N";
    var sMsgCn   = "";
    
    if(poData2 != "READ"){
        util.Control.setVisible(app, true, ["btn5", "opt16"]); // 첨부파일 저장
    } else {
        util.Control.setVisible(app, false, ["btn5", "opt16"]); // 첨부파일 저장
    }    
    
    if(poData2 == "CREATE"){
        var dsHpeSrvc = app.lookup("dsHpeSrvc")
        if(dsHpeSrvc.getRowCount() == 0){
            dsHpeSrvc.addRow();    
        }
        dsHpeSrvc.setValue(0, "EXMN_YMD", vsToday);    
    }
    
    if(sAge < 19) {
        
        if(poData2 == "CREATE") {
            bChecked = true;
            sCheckYn = "Y";
            sMsgCn   = "19세 미만 수검대상자 입니다.";
        } else {
            var dsChupList    = app.lookup("dsChupList");
            var sMaxInsptnYmd = dsChupList.getMax("INSPTN_YMD");
            
            //if(!cpr.utils.Util.isNullOrEmpty(sMaxInsptnYmd)) {
            if(!ValueUtil.isNull(sMaxInsptnYmd)){
                var nElpsYycnt = Math.floor(DateUtil.getDiffDay(sMaxInsptnYmd, vsToday) / 365)
                if(nElpsYycnt > 3) {
                    bChecked = true;
                    sCheckYn = "Y";
                    sMsgCn   = "19세 미만이고 수검일로부터 3년이 경과되어 수검대상자 입니다.";
                } else {
                    sMsgCn   = "19세 미만이지만 3년 이내 수검이력이 있어 수검대상자가 아닙니다.";
                }
            } else {
                bChecked = true;
                sCheckYn = "Y";

                if(dsChupList.getRowCount() > 0) {                    
                    sMsgCn   = "19세 미만이고 수검이력이 존재하지만 수검일자가 존재하지 않습니다.";
                } else {
                    sMsgCn   = "19세 미만이고 수검이력이 존재하지 않아 수검대상자 입니다.";
                }
            }
        }
    } else {
        sMsgCn = "19세 이상 수검대상자가 아닙니다.";
    }

    sInsptnTrprYn = sCheckYn;

    app.lookup("cominfomsg1").InfoMessage = sMsgCn;
    app.lookup("cbx4").checked = bChecked;
    objDs.setValue(0, "CHUP_INSPTN_TRPR_YN", sCheckYn);
    
    var dsCrisisScrenn = app.lookup("dsCrisisScrenn");
    if(dsCrisisScrenn.getRowCount() == 0){
        dsCrisisScrenn.addRow();
        dsCrisisScrenn.setValue(0, "CASE_MNG_NO", sCaseMngNo);
        dsCrisisScrenn.setValue(0, "CASE_MNG_ODRNO", sCaseMngOdrno);
        dsCrisisScrenn.setValue(0, "CRISIS_SCRENN_YN", "N");
        dsCrisisScrenn.setValue(0, "CLIENA_RPT_YN", "N");
        dsCrisisScrenn.setValue(0, "OUTHFA_FTSPT_EXPMN_YN", "N");
        dsCrisisScrenn.setValue(0, "ETC_CRISIS_SITTN_SGN_YN", "N");
    }
    if(ValueUtil.isNull(dsCrisisScrenn.getValue(0, "INSP_YMD"))){
        dsCrisisScrenn.setValue(0, "INSP_YMD", vsToday);
    }
    
    if(ValueUtil.isNull(dsCrisisScrenn.getValue(0, "CHIL_ILTRT_QUSTNB_TYPE_SE_CD"))){
        if(sAge >= 9 && sAge <= 10){
            dsCrisisScrenn.setValue(0, "CHIL_ILTRT_QUSTNB_TYPE_SE_CD", "01");
        //} else if(sAge >= 11 && sAge <= 24){
        } else if(sAge >= 11){
            dsCrisisScrenn.setValue(0, "CHIL_ILTRT_QUSTNB_TYPE_SE_CD", "02");
        } 
        /*
        else {
            // 9 ~ 24세가 아닌 경우 위기스크리닝 숨긴다.
            util.Control.setVisible(app, false, ["grp7"]);
        }
        */
    }
    util.Control.redraw(app, "grpData");   
    dsCrisisScrenn.commit();
}
exports.setInsptnTrprYn = setInsptnTrprYn;

function chkVal(poData1) {

    //저장시 validation 체크
    //데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, ["grd3","grd4","grd5","grd1","grd2"], "MSG")) return false;

    var objDs = app.lookup("dsInspSrvyList");
    //1.정서.행동특성검사
    objDs.setFilter("INSP_SRVY_TYPE_CL_SE_CD == '01'");
    if (!util.validate(app, "grd3")) return false;

    for(var i=0; i<util.Grid.getRowCount(app, "grd3"); i++) {
        var sInspYmd = util.Grid.getCellValue(app, "grd3", "INSP_YMD", i);
        if(sInspYmd > vsToday) {
            util.Msg.alert(app, "정서.행동특성검사 이력 목록의 " + (i+1)+ "번째 데이터에서 검사일자은(는) 현재일자를 벗어날 수 없습니다.");
            util.Tab.setSelectedTabItemById(app, "tab2", "1");
            return false;
        }
    }

    //2.인터넷.스마트폰진단
    objDs.setFilter("INSP_SRVY_TYPE_CL_SE_CD == '02'");
    if (!util.validate(app, "grd4")) return false;
    
    for(var i=0; i<util.Grid.getRowCount(app, "grd4"); i++) {
        var sInspYmd = util.Grid.getCellValue(app, "grd4", "INSP_YMD", i);
        if(sInspYmd > vsToday) {
            util.Msg.alert(app, "인터넷.스마트폰진단 이력 목록의 " + (i+1)+ "번째 데이터에서 검사일자은(는) 현재일자를 벗어날 수 없습니다.");
            util.Tab.setSelectedTabItemById(app, "tab2", "2");
            return false;
        }
    }

    //3.전문 프로그램 만족도 관리
    objDs.setFilter("INSP_SRVY_TYPE_CL_SE_CD == '03'");
    if (!util.validate(app, "grd5")) return false;
    
    for(var i=0; i<util.Grid.getRowCount(app, "grd5"); i++) {
        var sInspYmd = util.Grid.getCellValue(app, "grd5", "INSP_YMD", i);
        if(sInspYmd > vsToday) {
            util.Msg.alert(app, "전문프로그램만족도 목록의 " + (i+1)+ "번째 데이터에서 검사일자은(는) 현재일자를 벗어날 수 없습니다.");
            util.Tab.setSelectedTabItemById(app, "tab2", "3");
            return false;
        }
    }

    objDs.setFilter("INSP_SRVY_TYPE_CL_SE_CD == '0" + app.lookup("tab2").getSelectedTabItem().id + "'");

    //4.건강검진
    //4.1.수검대상자인 경우 반드시 건강검진 등록
    if(sInsptnTrprYn == "Y") {
        if(!app.lookup("cbx4").checked) {
            util.Msg.alert(app, "수검대상자입니다. 수검대상자여부를 선택해 주십시요.");
            util.Tab.setSelectedTabItemById(app, "tab1", "1");
            app.lookup("cbx4").focus();
            return false;
        }
    }
    
    objDs = app.lookup("dsChupList");
    if(app.lookup("cbx4").checked) {
        if(util.Grid.getRowCount(app, "grd1") == 0) {
            // 2022.12.12 현업 테스트 결과 수검대상인 경우로 수검 목록 추후 등록 되서 없을 수도 있다고 함
            /*
            util.Msg.alert(app, "건강검진 이력을 입력해주십시요.");
            util.Tab.setSelectedTabItemById(app, "tab1", "1");
            return false;
            */
        } else {
            // 2022.12.12 현업 테스트 결과 수검대상인 경우로 수검 목록 추후 등록 되서 없을 수도 있다고 함
            /*
            if(objDs.getRowCount() == objDs.getRowStatedCount(cpr.data.tabledata.RowState.DELETED)) {
                util.Msg.alert(app, "건강검진 이력을 입력해주십시요.");
                util.Tab.setSelectedTabItemById(app, "tab1", "1");
                return false;
            }
            */
            // 2022.12.14 건강검진의 경우 수검을 당해년도 혹은 그 이후년도에도 받을 수 있기때문에 수검일자 입력은 추후 입력이 되어야 함 
            /*
            for(var i=0; i<objDs.getRowCount(); i++) {
                if(objDs.getRowState(i) != cpr.data.tabledata.RowState.DELETED) {
                    if(ValueUtil.isNull(objDs.getValue(i, "INSPTN_YMD"))) {
                        util.Msg.alert(app, "건강검진 목록의 " + (i+1)+ "번째 데이터에서 수검일자은(는) 필수 입력 항목입니다.");
                        util.Tab.setSelectedTabItemById(app, "tab1", "1");
                        return false;
                    } else {
                        if(objDs.getValue(i, "INSPTN_YMD") > vsToday) {
                            util.Msg.alert(app, "건강검진 목록의 " + (i+1)+ "번째 데이터에서 수검일자은(는) 현재일자를 벗어날 수 없습니다.");
                            util.Tab.setSelectedTabItemById(app, "tab1", "1");
                            return false;
                        }
                    }
                }
            }
            */
        }
    } else {
//        if(util.Grid.getRowCount(app, "grd1") > 0){
//            util.Msg.alert(app, "수검미대상인 경우 건강검진이력을\n입력 하실 수 없습니다.");
//            return false;
//        }
    }

    //4.2. 필수입력항목 제크
    if (!util.validate(app, "grd1")) return false;

    //5.청소년활동안전공제
    objDs = app.lookup("dsActvtSafetyMuaiasList");    
    if(app.lookup("cbx2").checked) {
        /* 2023-02-03 청소년활동안전공제 로직 변경에 따라 validation체크 제외
        if(util.Grid.getRowCount(app, "grd2") == 0) {
            util.Msg.alert(app, "청소년활동안전공제 이력을 입력해주십시요.");
            util.Tab.setSelectedTabItemById(app, "tab1", "2");
            return false;
        } else {
            if(objDs.getRowCount() == objDs.getRowStatedCount(cpr.data.tabledata.RowState.DELETED)) {
                util.Msg.alert(app, "청소년활동안전공제 이력을 입력해주십시요.");
                util.Tab.setSelectedTabItemById(app, "tab1", "2");
                return false;
            }

            if (!util.validate(app, "grd2")) return false;
        }
        */
    } else {
        var cmbObj = app.lookup("cmb16");
        if(cmbObj.value == "") {
            /*
            util.Msg.alert(app, "청소년활동안전공제 제외대상사유를 선택해주십시요.");
            util.Tab.setSelectedTabItemById(app, "tab1", "2");
            cmbObj.focus();
            return false;
            */
        }
    }

    //가입여부 = "Y"일 경우 가입일자 필수체크    
    for(var i=0; i<objDs.getRowCount(); i++) {
        if(objDs.getValue(i, "JOIN_YN") == "Y") {
            if(ValueUtil.isNull(objDs.getValue(i, "JOIN_YMD"))) {
                /*
                util.Msg.alert(app, "청소년활동안전공제 목록의 " + (i+1)+ "번째 데이터에서 가입일자은(는) 필수 입력 항목입니다.");
                util.Tab.setSelectedTabItemById(app, "tab1", "2");
                return false;
                */
            } else {
                if(objDs.getValue(i, "JOIN_YMD") > vsToday) {
                    /*
                    util.Msg.alert(app, "청소년활동안전공제 목록의 " + (i+1)+ "번째 데이터에서 가입일자은(는) 현재일자를 벗어날 수 없습니다.");
                    util.Tab.setSelectedTabItemById(app, "tab1", "2");
                    return false;
                    */
                }
            }
        }
    }
    
    //6.위기스크리닝
    if(app.lookup("rdb1").value == "Y"){
        var dsCrisisScrenn = app.lookup("dsCrisisScrenn");
        if(ValueUtil.isNull(dsCrisisScrenn.getValue(0, "CRISIS_SCRENN_CN"))){
            util.Msg.alert(app, "아동학대위기상황보고 설문을 등록해주십시요.");
            app.lookup("btn4").focus();
            return false;
        }
        if(dsCrisisScrenn.getValue(0, "CLIENA_RPT_YN") == "Y"){
            if(ValueUtil.isNull(dsCrisisScrenn.getValue(0, "CLIENA_RPT_CN"))) {
                util.Msg.alert(app, "아동학대위기상황보고 내담자 보고 내용을 입력해주십시요.");
                app.lookup("ipb9").focus();
                return false;
            }
        }
        if(dsCrisisScrenn.getValue(0, "OUTHFA_FTSPT_EXPMN_YN") == "Y"){
            if(ValueUtil.isNull(dsCrisisScrenn.getValue(0, "OUTHFA_FTSPT_EXPMN_CN"))) {
                util.Msg.alert(app, "아동학대위기상황보고 가정 밖 보호시설 경험자\n내용을 입력해주십시요.");
                app.lookup("ipb10").focus();
                return false;
            }
        }
        if(dsCrisisScrenn.getValue(0, "ETC_CRISIS_SITTN_SGN_YN") == "Y"){
            if(ValueUtil.isNull(dsCrisisScrenn.getValue(0, "ETC_CRISIS_SITTN_SGN_CN"))) {
                util.Msg.alert(app, "아동학대위기상황보고 기타 위기상황 징후\n내용을 입력해주십시요.");
                app.lookup("ipb11").focus();
                return false;
            }
        }
    }
    if(app.lookup("dsHpeSrvc").getValue(0, "EXMN_YMD") == ""){
        app.lookup("dsHpeSrvc").setValue(0, "EXMN_YMD", app.lookup("dti9").value)
    }
    
    //7.희망서비스조사표
    if(app.lookup("rdb2").value == "Y"){
        var hpeSrvc = app.lookup("dsHpeSrvc").getValue(0, "HPE_SRVC_RANKON_GOAL_SE_CD");
        if(ValueUtil.isNull(hpeSrvc)) {
            util.Msg.alert(app, "희망서비스 조사표는 필수 입력 사항입니다.");
            return false;
        }
    }
    return true;
}
exports.chkVal = chkVal;

function setGrdInspSrvy(objGrd) {

    var rowIdx = objGrd.getSelectedRow().getIndex();    

    var objDs = null;
    objDs = app.lookup("dsInspSrvyList");

    objDs.setValue(rowIdx, "CASE_MNG_NO"            , sCaseMngNo);
    objDs.setValue(rowIdx, "CASE_MNG_ODRNO"         , sCaseMngOdrno);
    objDs.setValue(rowIdx, "INSP_SRVY_TYPE_CL_SE_CD", "0" + app.lookup("tab2").getSelectedTabItem().id);
    objDs.setValue(rowIdx, "DEL_YN"                 , "N");
}

/*
 * 설문 팝업 호출
 */
function inspSrvylPop(row, qustnbTmptMngNo, qustnbMngNo, srvyRspnsMngNo, inspSrvyNm, grdId, sucdeItrvwRcordpYn){
    var initValue = null;
    if(popMody){
        initValue = { "QUSTNB_MNG_NO"      : qustnbMngNo,
                      "QUSTNB_TMPT_MNG_NO" : qustnbTmptMngNo,
                      "SRVY_RSPNS_MNG_NO"  : srvyRspnsMngNo,
                      "CASE_MNG_NO"        : sCaseMngNo,
                      "CASE_MNG_ODRNO"     : sCaseMngOdrno
                    };    
    } else {
        initValue = { "QUSTNB_MNG_NO"      : qustnbMngNo,
                      "QUSTNB_TMPT_MNG_NO" : qustnbTmptMngNo,
                      "SRVY_RSPNS_MNG_NO"  : srvyRspnsMngNo,
                      "CASE_MNG_NO"        : sCaseMngNo,
                      "CASE_MNG_ODRNO"     : sCaseMngOdrno,
                      "READONLY"           : popMody
                    };
    }
    

    util.Dialog.open(app, "app/drmgs/case/occpSurvshtDtlPopup", inspSrvyNm, 940, 760, function(e) {

        var dialog = e.control;

        var returnValue    = dialog.returnValue;
        var dsInspSrvyList = app.lookup("dsInspSrvyList"); // 위기스크리닝 제외 설문
        var dsCrisisScrenn = app.lookup("dsCrisisScrenn"); // 위기스크리닝 설문
        
        var srvyScore  = ""; // 총점
        var srvyResult = ""; // 설문결과

        if(!!returnValue && !!returnValue.getValue("SRVY_RSPNS_MNG_NO")){

            srvyScore = returnValue.getValue("GRDNG_SCORE");

            if(grdId == "grd3" && sucdeItrvwRcordpYn != "Y"){ // 정서.행동특성검사
                if(srvyScore < 12){
                    srvyResult = "정상군";
                } else if(srvyScore == 13 || srvyScore == 14){
                    srvyResult = "관심군(일반관리)";
                } else {
                    srvyResult = "관심군(우선관리)";
                }
                dsInspSrvyList.setValue(row, "INSP_RESULT_SCORE", srvyScore); // 검사결과점수
                dsInspSrvyList.setValue(row, "SUICIDE_SRVY_YN"  , returnValue.getValue("SUICIDE_SRVY_YN")); // 자살면담기록지대상여부

            } else if(grdId == "grd4"){ // 인터넷.스마트폰 진단
                var score1 = Number(returnValue.getValue("SCORE_1"));
                var score3 = Number(returnValue.getValue("SCORE_3"));
                var score4 = Number(returnValue.getValue("SCORE_4"));
                dsInspSrvyList.setValue(row, "INTNET_DGNSS_FCTR_SCORE1", score1); // 1요인 점수
                dsInspSrvyList.setValue(row, "INTNET_DGNSS_FCTR_SCORE3", score3); // 3요인 점수
                dsInspSrvyList.setValue(row, "INTNET_DGNSS_FCTR_SCORE4", score4); // 4요인 점수
                
                var srvyGrade = "";
                var inspKndSe = app.lookup(grdId).getCellValue(row, 1); // 진단타입
                if(inspKndSe == "01"){ // 인터넷진단-초등
                    if(srvyScore >= 42 || (score1 >= 14 && score3 >= 13 && score4 >= 13)){
                        srvyGrade = "3";
                    }
                    if(srvyResult == ""){
                        if(srvyScore >= 39 && srvyScore <= 41){
                            srvyGrade = "2";
                        }
                        if(score1 >= 13 || score3 >= 12 || score4 >= 12)
                        {
                            srvyGrade = "2";
                        }
                    }
                    if(srvyResult == ""){
                        if(srvyScore <= 38 && score1 <= 12 && score3 <= 11 && score4 <= 11){
                            srvyGrade = "1";
                        }
                    }
                } else if(inspKndSe == "02"){ // 인터넷진단-중,고등
                    if(srvyScore >= 44 || (score1 >= 15 && score3 >= 13 && score4 >= 14)){
                        srvyGrade = "3";
                    }
                    if(srvyResult == ""){
                        if(srvyScore >= 41 && srvyScore <= 43){
                            srvyGrade = "2";
                        }
                        if(score1 >= 14 || score3 >= 12 || score4 >= 12)
                        {
                            srvyGrade = "2";
                        }
                    }
                    if(srvyResult == ""){
                        if(srvyScore <= 40 && score1 <= 13 && score3 <= 11 && score4 <= 11){
                            srvyGrade = "1";
                        }
                    }
                } else if(inspKndSe == "03"){ // 스마트폰진단
                    if(srvyScore >= 45 || (score1 >= 16 && score3 >= 13 && score4 >= 14)){
                        srvyGrade = "3";
                    }
                    if(srvyResult == ""){
                        if(srvyScore >= 42 && srvyScore <= 44){
                            srvyGrade = "2";
                        }
                        if(score1 >= 14 || score3 >= 12 || score4 >= 13)
                        {
                            srvyGrade = "2";
                        }
                    }
                    if(srvyResult == ""){
                        if(srvyScore <= 41 && score1 <= 13 && score3 <= 11 && score4 <= 12){
                            srvyGrade = "1";
                        }
                    }
                    if(returnValue.getValue("SMART_YN") == "N"){ // 스마트폰을 전혀 사용 안함
                        srvyGrade = "1";
                    }
                }
                if(srvyGrade == "3"){
                    srvyResult = "고위험 사용자군";
                } else if(srvyGrade == "2"){
                    srvyResult = "잠재적 위험 사용자군";
                } else if(srvyGrade == "1"){
                    srvyResult = "일반 사용자군";
                }
                
                dsInspSrvyList.setValue(row, "INTNET_DGNSS_SUM_SCORE" , srvyScore);  // 검사결과점수
            } else if(grdId == "grd6"){ // 심리정서환경척도
                dsInspSrvyList.setValue(row, "ANXIET_DEPRES_SCORE" , returnValue.getValue("ANXIET_DEPRES_SCORE"));  // 우울·불안
                dsInspSrvyList.setValue(row, "SURPLU_GHVR_ATENTA_CNCTR_IMPLS_SCORE" , returnValue.getValue("SURPLU_GHVR_ATENTA_CNCTR_IMPLS_SCORE"));  // 과잉행동·주의집중·충동
                dsInspSrvyList.setValue(row, "DEFIAN_CNDCT_SCORE" , returnValue.getValue("DEFIAN_CNDCT_SCORE"));  // 반항·품행
                dsInspSrvyList.setValue(row, "DELUSI_AUHA_SCORE" , returnValue.getValue("DELUSI_AUHA_SCORE"));  // 망상·환청
                dsInspSrvyList.setValue(row, "ADDC_SCORE" , returnValue.getValue("ADDC_SCORE"));  // 중독
                dsInspSrvyList.setValue(row, "SUCDE_SLFIJR_SCORE" , returnValue.getValue("SUCDE_SLFIJR_SCORE"));  // 자살·자해
                dsInspSrvyList.setValue(row, "HOUSEK_ENVRN_SCORE" , returnValue.getValue("HOUSEK_ENVRN_SCORE"));  // 가정환경
                dsInspSrvyList.setValue(row, "FRIDA_ENVRN_SCORE" , returnValue.getValue("FRIDA_ENVRN_SCORE"));  // 또래관계
                dsInspSrvyList.setValue(row, "RGN_SOCTY_ENVRN_SCORE" , returnValue.getValue("RGN_SOCTY_ENVRN_SCORE"));  // 지역사회환경
                dsInspSrvyList.setValue(row, "PRTCTN_FCTR_SCORE" , returnValue.getValue("PRTCTN_FCTR_SCORE"));  // 보호요인
                dsInspSrvyList.setValue(row, "PARNTS_SNDTER_REL_SCORE" , returnValue.getValue("PARNTS_SNDTER_REL_SCORE"));  // 부모·자녀관계
                dsInspSrvyList.setValue(row, "ANXIET_DEPRES_RESULT_NM" , returnValue.getValue("ANXIET_DEPRES_RESULT_NM"));  // 우울·불안결과
                dsInspSrvyList.setValue(row, "SURPLU_GHVR_ATENTA_CNCTR_IMPLS_RESULT_NM" , returnValue.getValue("SURPLU_GHVR_ATENTA_CNCTR_IMPLS_RESULT_NM"));  // 과잉행동·주의집중·충동결과
                dsInspSrvyList.setValue(row, "DEFIAN_CNDCT_RESULT_NM" , returnValue.getValue("DEFIAN_CNDCT_RESULT_NM"));  // 반항·품행결과
                dsInspSrvyList.setValue(row, "DELUSI_AUHA_RESULT_NM" , returnValue.getValue("DELUSI_AUHA_RESULT_NM"));  // 망상·환청결과
                dsInspSrvyList.setValue(row, "ADDC_RESULT_NM" , returnValue.getValue("ADDC_RESULT_NM"));  // 중독결과
                dsInspSrvyList.setValue(row, "SUCDE_SLFIJR_RESULT_NM" , returnValue.getValue("SUCDE_SLFIJR_RESULT_NM"));  // 자살·자해결과
                dsInspSrvyList.setValue(row, "HOUSEK_ENVRN_RESULT_NM" , returnValue.getValue("HOUSEK_ENVRN_RESULT_NM"));  // 가정환경결과
                dsInspSrvyList.setValue(row, "FRIDA_ENVRN_RESULT_NM" , returnValue.getValue("FRIDA_ENVRN_RESULT_NM"));  // 또래관계결과
                dsInspSrvyList.setValue(row, "RGN_SOCTY_ENVRN_RESULT_NM" , returnValue.getValue("RGN_SOCTY_ENVRN_RESULT_NM"));  // 지역사회환경결과
                dsInspSrvyList.setValue(row, "PRTCTN_FCTR_RESULT_NM" , returnValue.getValue("PRTCTN_FCTR_RESULT_NM"));  // 보호요인결과
                dsInspSrvyList.setValue(row, "PARNTS_SNDTER_REL_RESULT_NM" , returnValue.getValue("PARNTS_SNDTER_REL_RESULT_NM"));  // 부모·자녀관계결과
            } else if(grdId == "grd7"){ // 자립역량척도
                dsInspSrvyList.setValue(row, "DIGNIT_SCORE" , returnValue.getValue("DIGNIT_SCORE"));  // 자존감
                dsInspSrvyList.setValue(row, "SINCER_SCORE" , returnValue.getValue("SINCER_SCORE"));  // 성실성
                dsInspSrvyList.setValue(row, "SCHULW_EFFICA_SCORE" , returnValue.getValue("SCHULW_EFFICA_SCORE"));  // 학업효능감
                dsInspSrvyList.setValue(row, "COSE_INFO_EXPLR_ACTVT_SCORE" , returnValue.getValue("COSE_INFO_EXPLR_ACTVT_SCORE"));  // 진로정보탐색활동
                dsInspSrvyList.setValue(row, "SOCIAL_SEOFCO_SCORE" , returnValue.getValue("SOCIAL_SEOFCO_SCORE"));  // 사회적유능
                dsInspSrvyList.setValue(row, "DIGNIT_RESULT_NM" , returnValue.getValue("DIGNIT_RESULT_NM"));  // 자존감결과
                dsInspSrvyList.setValue(row, "SINCER_RESULT_NM" , returnValue.getValue("SINCER_RESULT_NM"));  // 성실성결과
                dsInspSrvyList.setValue(row, "SCHULW_EFFICA_RESULT_NM" , returnValue.getValue("SCHULW_EFFICA_RESULT_NM"));  // 학업효능감결과
                dsInspSrvyList.setValue(row, "COSE_INFO_EXPLR_ACTVT_RESULT_NM" , returnValue.getValue("COSE_INFO_EXPLR_ACTVT_RESULT_NM"));  // 진로정보탐색활동결과
                dsInspSrvyList.setValue(row, "SOCIAL_SEOFCO_RESULT_NM" , returnValue.getValue("SOCIAL_SEOFCO_RESULT_NM"));  // 사회적유능결과
            } else if(grdId == ""){ // 위기스크리닝
                var grdngScore = Number(returnValue.getValue("GRDNG_SCORE")); // 위기스크리닝점수
                if(grdngScore > 0){
                    dsCrisisScrenn.setValue(0, "CRISIS_SCRENN_YN", "Y");
                    app.lookup("cbx1").checked = true;    
                } else {
                    dsCrisisScrenn.setValue(0, "CRISIS_SCRENN_YN", "N");
                    app.lookup("cbx1").checked = false;
                }
                dsCrisisScrenn.setValue(0, "QUSTNB_TMPT_MNG_NO", returnValue.getValue("QUSTNB_TMPT_MNG_NO")); // 설문지템플릿관리번호
                dsCrisisScrenn.setValue(0, "QUSTNB_MNG_NO" , returnValue.getValue("QUSTNB_MNG_NO"));  // 설문지관리번호
                dsCrisisScrenn.setValue(0, "CRISIS_SCRENN_CN", returnValue.getValue("CRISIS_SCRENN_RESULT")); // 위기스크리닝 결과
                dsCrisisScrenn.setValue(0, "SRVY_RSPNS_MNG_NO" , returnValue.getValue("SRVY_RSPNS_MNG_NO"));  // 설문응답관리번호
            }
            
            if(ValueUtil.isNull(grdId)){
                util.Control.redraw(app, "grp7");
            } else {
                if(sucdeItrvwRcordpYn != "Y") {
                    dsInspSrvyList.setValue(row, "QUSTNB_TMPT_MNG_NO", returnValue.getValue("QUSTNB_TMPT_MNG_NO")); // 설문지템플릿관리번호
                    dsInspSrvyList.setValue(row, "QUSTNB_MNG_NO"     , returnValue.getValue("QUSTNB_MNG_NO"));      // 설문지관리번호
                    dsInspSrvyList.setValue(row, "SRVY_RSPNS_MNG_NO" , returnValue.getValue("SRVY_RSPNS_MNG_NO"));  // 설문응답관리번호
                    dsInspSrvyList.setValue(row, "INSP_RESULT_CN"    , srvyResult); // 검사결과내용
                } else {                
                    var qustnbTmptMngNo2 = returnValue.getValue("QUSTNB_TMPT_MNG_NO");
                    var qustnbMngNo2     = returnValue.getValue("QUSTNB_MNG_NO");
                    var srvyRspnsMngNo2  = returnValue.getValue("SRVY_RSPNS_MNG_NO");
    
                    dsInspSrvyList.setValue(row, "QUSTNB_TMPT_MNG_NO2", qustnbTmptMngNo2); // 설문지템플릿관리번호
                    dsInspSrvyList.setValue(row, "QUSTNB_MNG_NO2"     , qustnbMngNo2);     // 설문지관리번호
                    dsInspSrvyList.setValue(row, "SRVY_RSPNS_MNG_NO2" , srvyRspnsMngNo2);  // 설문응답관리번호
    
                    if(!ValueUtil.isNull(qustnbTmptMngNo2) && !ValueUtil.isNull(qustnbMngNo2) && !ValueUtil.isNull(srvyRspnsMngNo2)) {
                        dsInspSrvyList.setValue(row, "SUCDE_ITRVW_RCORDP_WRT_YN" , "Y");   // 자살면담기록지작성여부
                    } else {
                        dsInspSrvyList.setValue(row, "SUCDE_ITRVW_RCORDP_WRT_YN" , "N");   // 자살면담기록지작성여부
                    }
                }
                util.Control.redraw(app, grdId);
            }
            
        }

    }, initValue);
}

function setDsInspSrvyRowCnt() {

    var vnSeltTabId = util.Tab.getSelectedId(app, "tab2");

    var comTitleId = "comGridTitle" + (cpr.utils.Util.toNumber(vnSeltTabId) + 2);
    var objGrdId   = "grd" + (cpr.utils.Util.toNumber(vnSeltTabId) + 2);

    app.lookup(comTitleId).setAppProperty("rowCount", 0);
    app.lookup(comTitleId).setAppProperty("rowCount", util.Grid.getRowCount(app, objGrdId));
}

function setDsChupRowCnt() {
    
    app.lookup("comGridTitle8").setAppProperty("rowCount", 0);    
    app.lookup("comGridTitle8").setAppProperty("rowCount", util.Grid.getRowCount(app, "grd1"));
}

function setDsActvtSafetyMuaiasRowCnt() {
    
    app.lookup("comGridTitle2").setAppProperty("rowCount", 0);
    app.lookup("comGridTitle2").setAppProperty("rowCount", util.Grid.getRowCount(app, "grd2"));
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){

}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){

    util.Submit.send(app, 'subOnLoad', function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, 'grpData');           
        }
    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(e){

    var cmb5 = e.control;

    var grd5   = app.lookup("grd5");
    var rowIdx = grd5.getSelectedRow().getIndex();

    var dsSpcltyProgrmDgstfnClCd = app.lookup("dsSpcltyProgrmDgstfnClCd");
    var rIdx = dsSpcltyProgrmDgstfnClCd.findFirstRow("CMMNS_CD_VALUE == '" + cmb5.value + "'").getIndex();

    var preQustnbTmptMngNo = dsSpcltyProgrmDgstfnClCd.getValue(rIdx, "ADDTNG_MNG_VALUE1"); //사전_설문지템플릿관리번호
    var afQustnbTmptMngNo  = dsSpcltyProgrmDgstfnClCd.getValue(rIdx, "ADDTNG_MNG_VALUE2"); //사후_설문지템플릿관리번호

    var dsInspSrvyList = app.lookup("dsInspSrvyList");
    dsInspSrvyList.setValue(rowIdx, "PRE_QUSTNB_TMPT_MNG_NO", preQustnbTmptMngNo);
    dsInspSrvyList.setValue(rowIdx, "AF_QUSTNB_TMPT_MNG_NO" , afQustnbTmptMngNo);

    if(!cpr.utils.Util.isNullOrEmpty(preQustnbTmptMngNo) && cpr.utils.Util.isNullOrEmpty(afQustnbTmptMngNo)) {
        dsInspSrvyList.setValue(rowIdx, "BEFFAT_AFTFCT_SE_CD" , "PRE");
    } else if(cpr.utils.Util.isNullOrEmpty(preQustnbTmptMngNo) && !cpr.utils.Util.isNullOrEmpty(afQustnbTmptMngNo)) {
        dsInspSrvyList.setValue(rowIdx, "BEFFAT_AFTFCT_SE_CD" , "AF");
    }
}

/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 정서 행동특성검사
 */
function onBtn1Click2(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;

    var grd3   = app.lookup("grd3");
    var rowIdx = grd3.getSelectedRow().getIndex();

    var inspKndSe = grd3.getCellValue(rowIdx, 0);
    var inspYmd   = grd3.getCellValue(rowIdx, 1);
    if(inspKndSe == ""){
        util.Msg.alert(app, "검사종류를 선택하세요.");
        return;
    }

    if(inspYmd == ""){
        util.Msg.alert(app, "검사일자를 선택하세요.");
        return;
    } else {
        if(inspYmd > vsToday) {
            util.Msg.alert(app, "검사일자는 현재일자를 벗어날 수 없습니다.");
            return;
        }
    }

    var dsQusList      = app.lookup("dsQusList");
    var dsInspSrvyList = app.lookup("dsInspSrvyList");

    var qustnbTmptMngNo = ""; // 설문지템플릿관리번호
    var qustnbMngNo     = ""; // 설문지관리번호
    var popTitle        = ""; // 팝업타이틀

    var dsInspKndSeCd = app.lookup("dsInspKndSeCd");
    var rIdx          = dsInspKndSeCd.findFirstRow("CMMNS_CD_VALUE == '" + inspKndSe + "'").getIndex();
    qustnbTmptMngNo   = dsInspKndSeCd.getValue(rIdx, "ADDTNG_MNG_VALUE1"); //설문지템플릿관리번호

    //TODO 설문지템플릿번호 공통코드로 추가되면 팝업타이틀 셋팅 로직 추가
    if(inspKndSe == "01"){
        popTitle = "정서·행동특성검사 CPSQ";
    } else {
        popTitle = "정서·행동특성검사 AMPQ-Ⅱ";
    }

    dsQusList.setFilter("QUSTNB_TMPT_MNG_NO == '" + qustnbTmptMngNo + "'");

    if(dsQusList.getRowCount() > 0) {
        qustnbTmptMngNo = dsQusList.getRowData(0).QUSTNB_TMPT_MNG_NO;
        qustnbMngNo     = dsQusList.getRowData(0).QUSTNB_MNG_NO;
    }

    var srvyRspnsMngNo = dsInspSrvyList.getRowData(rowIdx).SRVY_RSPNS_MNG_NO; // 설문응답관리번호

    inspSrvylPop(rowIdx, qustnbTmptMngNo, qustnbMngNo, srvyRspnsMngNo, popTitle, grd3.id, "N");
    
}

/*
 * "등록" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 정서.행동특성검사 - 자살면담기록지
 */
function onBtn9Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn9 = e.control;

    var grd3   = app.lookup("grd3");
    var rowIdx = grd3.getSelectedRow().getIndex();

    var inspKndSe = grd3.getCellValue(rowIdx, 0);
    var inspYmd   = grd3.getCellValue(rowIdx, 1);
    if(inspKndSe == "") {
        util.Msg.alert(app, "검사종류를 선택하세요.");
        return;
    }
    
    if(inspYmd == ""){
        util.Msg.alert(app, "검사일자를 선택하세요.");
        return;
    } else {
        if(inspYmd > vsToday) {
            util.Msg.alert(app, "검사일자는 현재일자를 벗어날 수 없습니다.");
            return;
        }
    }

    var dsQusList      = app.lookup("dsQusList");
    var dsInspSrvyList = app.lookup("dsInspSrvyList");

    var qustnbTmptMngNo = ""; // 설문지템플릿관리번호
    var qustnbMngNo     = ""; // 설문지관리번호
    var popTitle        = ""; // 팝업타이틀

    var dsInspKndSeCd = app.lookup("dsInspKndSeCd");
    var rIdx          = dsInspKndSeCd.findFirstRow("CMMNS_CD_VALUE == '" + inspKndSe + "'").getIndex();
    qustnbTmptMngNo   = dsInspKndSeCd.getValue(rIdx, "ADDTNG_MNG_VALUE2"); //자살면담기록지템플릿관리번호
    popTitle          = "자살면담기록지";
    
    dsQusList.setFilter("QUSTNB_TMPT_MNG_NO == '" + qustnbTmptMngNo + "'");
    
    if(dsQusList.getRowCount() > 0) {
        qustnbTmptMngNo = dsQusList.getRowData(0).QUSTNB_TMPT_MNG_NO;
        qustnbMngNo     = dsQusList.getRowData(0).QUSTNB_MNG_NO;
    }

    var srvyRspnsMngNo = dsInspSrvyList.getRowData(rowIdx).SRVY_RSPNS_MNG_NO2; // 설문응답관리번호2
    
    inspSrvylPop(rowIdx, qustnbTmptMngNo, qustnbMngNo, srvyRspnsMngNo, popTitle, grd3.id, "Y");
    
}

/*
 * "등록" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 인터넷 스마트폰 진단
 */
function onBtn2Click2(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;

    var grd4   = app.lookup("grd4");
    var rowIdx = grd4.getSelectedRow().getIndex();

    var inspKndSe = grd4.getCellValue(rowIdx, 1);
    var inspYmd   = grd4.getCellValue(rowIdx, 0);    
    if(inspYmd == ""){
        util.Msg.alert(app, "검사일자를 선택하세요.");
        return;
    } else {
        if(inspYmd > vsToday) {
            util.Msg.alert(app, "검사일자는 현재일자를 벗어날 수 없습니다.");
            return;
        }
    }
    
    if(inspKndSe == ""){
        util.Msg.alert(app, "진단타입을 선택하세요.");
        return;
    } 
    
    var dsQusList      = app.lookup("dsQusList");
    var dsInspSrvyList = app.lookup("dsInspSrvyList");
    
    var qustnbTmptMngNo = ""; // 설문지템플릿관리번호
    var qustnbMngNo     = ""; // 설문지관리번호
    var popTitle        = ""; // 팝업타이틀
    
    var dsIntnetSmrtpDgnssClSeCd = app.lookup("dsIntnetSmrtpDgnssClSeCd");
    var rIdx                     = dsIntnetSmrtpDgnssClSeCd.findFirstRow("CMMNS_CD_VALUE == '" + inspKndSe + "'").getIndex();
    qustnbTmptMngNo              = dsIntnetSmrtpDgnssClSeCd.getValue(rIdx, "ADDTNG_MNG_VALUE1"); //설문지템플릿관리번호
    
    //TODO 설문지템플릿번호 공통코드로 추가되면 팝업타이틀 셋팅 로직 추가
    if(inspKndSe == "03"){ // 스마트폰 중독 진단        
        popTitle = "스마트폰 중독 진단";
    } else {
        popTitle = "인터넷 중독 진단";
    }

    dsQusList.setFilter("QUSTNB_TMPT_MNG_NO == '" + qustnbTmptMngNo + "'");

    if(dsQusList.getRowCount() > 0) {
        qustnbTmptMngNo = dsQusList.getRowData(0).QUSTNB_TMPT_MNG_NO;
        qustnbMngNo     = dsQusList.getRowData(0).QUSTNB_MNG_NO;
    }
    
    var srvyRspnsMngNo = dsInspSrvyList.getRowData(rowIdx).SRVY_RSPNS_MNG_NO; // 설문응답관리번호
     
    inspSrvylPop(rowIdx, qustnbTmptMngNo, qustnbMngNo, srvyRspnsMngNo, popTitle, grd4.id, "N");

}

/*
 * "등록" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var btn4 = e.control;
    if(app.lookup("rdb1").value == "N"){
        util.Msg.alert(app, "'아동학대 위기상황 보고'의\n실시여부를 '실시'로 선택하셔야 합니다.");
    } else {
        var dsCrisisScrenn = app.lookup("dsCrisisScrenn");
        var chilIltrtQustnbTypeSeCd = dsCrisisScrenn.getValue(0 , "CHIL_ILTRT_QUSTNB_TYPE_SE_CD"); // 아동학대설문지유형구분코드
        var rowIdx = 0;
        var qustnbTmptMngNo = dsCrisisScrenn.getValue(0 , "QUSTNB_TMPT_MNG_NO");
        var qustnbMngNo = dsCrisisScrenn.getValue(0 , "QUSTNB_MNG_NO");
        var srvyRspnsMngNo = dsCrisisScrenn.getValue(0 , "SRVY_RSPNS_MNG_NO");
        var popTitle = "";
        if(ValueUtil.isNull(qustnbTmptMngNo)){
            if(chilIltrtQustnbTypeSeCd == "01"){ // 9 ~ 10 세용
                qustnbTmptMngNo = "TM2023021300001";
                popTitle = "아동학대 위기상황 확인(9~10세용)";
            } else if(chilIltrtQustnbTypeSeCd == "02"){ // 11 ~ 24 세용
                qustnbTmptMngNo = "TM2023021300002";
                popTitle = "아동학대 위기상황 확인(11~24세용)";
            }
        }
        // 해당없음, 고위험군
        inspSrvylPop(rowIdx, qustnbTmptMngNo, qustnbMngNo, srvyRspnsMngNo, popTitle, "", "N");
    }
}

/*
 * "등록" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 전문 프로그램 만족도 관리
 */
function onBtn3Click2(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;

    var grd5   = app.lookup("grd5");
    var rowIdx = grd5.getSelectedRow().getIndex();
    
    var spcltyProgrmDgst = grd5.getCellValue(rowIdx, 0);
    var beffatAftfctSe   = grd5.getCellValue(rowIdx, 1);
    var inspYmd          = grd5.getCellValue(rowIdx, 2);
    
    if(spcltyProgrmDgst == ""){
        util.Msg.alert(app, "만족도타입을 선택하세요.");
        return;
    }    
    if(beffatAftfctSe == ""){
        util.Msg.alert(app, "사전, 사후를 선택하세요.");
        return;
    }    
    if(inspYmd == ""){
        util.Msg.alert(app, "검사일자를 선택하세요.");
        return;
    } else {
        if(inspYmd > vsToday) {
            util.Msg.alert(app, "검사일자는 현재일자를 벗어날 수 없습니다.");
            return;
        }
    }

    var qustnbTmptMngNo = ""; // 설문지템플릿관리번호
    var qustnbMngNo     = ""; // 설문지관리번호
    var popTitle        = ""; // 팝업타이틀

    var dsSpcltyProgrmDgstfnClCd = app.lookup("dsSpcltyProgrmDgstfnClCd");
    var rIdx  = dsSpcltyProgrmDgstfnClCd.findFirstRow("CMMNS_CD_VALUE == '" + spcltyProgrmDgst + "'").getIndex();
    var sCdnm = dsSpcltyProgrmDgstfnClCd.getValue(rIdx, "CMMNS_CD_VALUE_NM");

    popTitle = "전문 프로그램 만족도 관리 - " + sCdnm;

    //TODO 설문지템플릿번호 공통코드로 추가되면 팝업타이틀 셋팅 로직 추가
    var dsInspSrvyList = app.lookup("dsInspSrvyList");    
    if(beffatAftfctSe == "PRE") {
        qustnbTmptMngNo = dsSpcltyProgrmDgstfnClCd.getValue(rIdx, "ADDTNG_MNG_VALUE1");
        popTitle        = popTitle + " 사전";
    } else {
        qustnbTmptMngNo = dsSpcltyProgrmDgstfnClCd.getValue(rIdx, "ADDTNG_MNG_VALUE2");
        popTitle        = popTitle + " 사후";
    }

    var dsQusList = app.lookup("dsQusList");    
    dsQusList.setFilter("QUSTNB_TMPT_MNG_NO == '" + qustnbTmptMngNo + "'");
    
    if(dsQusList.getRowCount() > 0) {
        qustnbTmptMngNo = dsQusList.getRowData(0).QUSTNB_TMPT_MNG_NO;
        qustnbMngNo     = dsQusList.getRowData(0).QUSTNB_MNG_NO;
    }
    var dsInspSrvyList = app.lookup("dsInspSrvyList");
    var srvyRspnsMngNo = dsInspSrvyList.getRowData(rowIdx).SRVY_RSPNS_MNG_NO; // 설문응답관리번호

    inspSrvylPop(rowIdx, qustnbTmptMngNo, qustnbMngNo, srvyRspnsMngNo, popTitle, grd5.id, "N");
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 검사/설문 행추가
 */
function onComBtnGridInspSrvyInsert(e){

    var comBtnGrid = e.control;

    setGrdInspSrvy(comBtnGrid.grid);

    setDsInspSrvyRowCnt();
}

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onTab2SelectionChange(e){

    var tab2 = e.control;

    var tabId = tab2.getSelectedTabItem().id;
    if(tabId != 6){
        var dsInspSrvyList = app.lookup("dsInspSrvyList");
    
        dsInspSrvyList.setFilter("INSP_SRVY_TYPE_CL_SE_CD == '0" + tabId + "'");
    
        setDsInspSrvyRowCnt();
    }
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 건강검진 행추가
 */
function onComBtnGrid9Insert(e){

    var comBtnGrid9 = e.control;

    var rowIdx = comBtnGrid9.grid.getSelectedRow().getIndex();    

    var objDs = app.lookup("dsChupList");

    objDs.setValue(rowIdx, "CASE_MNG_NO"   , sCaseMngNo);
    objDs.setValue(rowIdx, "CASE_MNG_ODRNO", sCaseMngOdrno);    
    objDs.setValue(rowIdx, "REG_YMD"       , vsToday);
    objDs.setValue(rowIdx, "INSPTN_YN"     , "Y");

    setDsChupRowCnt();

    app.lookup("grp14").redraw();
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 청소년활동안전공제
 */
function onComBtnGrid2Insert(e){

    var comBtnGrid2 = e.control;

    var rowIdx = comBtnGrid2.grid.getSelectedRow().getIndex();

    var objDs = app.lookup("dsActvtSafetyMuaiasList");

    objDs.setValue(rowIdx, "CASE_MNG_NO"   , sCaseMngNo);
    objDs.setValue(rowIdx, "CASE_MNG_ODRNO", sCaseMngOdrno);    
    objDs.setValue(rowIdx, "REG_YMD"       , vsToday);

    setDsActvtSafetyMuaiasRowCnt();

    app.lookup("grp4").redraw();
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx4ValueChange2(e){

    var cbx4 = e.control;
    
    var objDs = app.lookup("dsCaseChupList");
    if(objDs.getRowCount() == 0) {
        objDs.addRow();
    }

    if(ValueUtil.isNull(objDs.getValue(0,"CASE_MNG_NO")) && ValueUtil.isNull(objDs.getValue(0,"CASE_MNG_ODRNO"))) {
        objDs.setValue(0, "CASE_MNG_NO"   , sCaseMngNo);
        objDs.setValue(0, "CASE_MNG_ODRNO", sCaseMngOdrno);
    }

    if(cbx4.checked) {
        objDs.setValue(0, "CHUP_INSPTN_TRPR_YN", "Y");
    } else {
        objDs.setValue(0, "CHUP_INSPTN_TRPR_YN", "N");
    }

    app.lookup("grp14").redraw();       
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 * 청소년활동안전공제.대상여부
 */
function onCbx2ValueChange(e){

    var cbx2  = app.lookup("cbx2")
    var cmb16 = app.lookup('cmb16');

    var objDs = app.lookup("dsCaseChupList");
    if(objDs.getRowCount() == 0) {
        objDs.addRow();
    }

    if(ValueUtil.isNull(objDs.getValue(0,"CASE_MNG_NO")) && ValueUtil.isNull(objDs.getValue(0,"CASE_MNG_ODRNO"))) {
        objDs.setValue(0, "CASE_MNG_NO"   , sCaseMngNo);
        objDs.setValue(0, "CASE_MNG_ODRNO", sCaseMngOdrno);
    }

    if(cbx2.checked) {
        cmb16.enabled = false;
        objDs.setValue(0, "ACTVT_SAFETY_MUAIAS_TRPR_YN"           , "Y");
        objDs.setValue(0, "ACTVT_SAFETY_MUAIAS_EXCL_TRGT_CS_SE_CD", "");

    } else {
        cmb16.enabled = true;
        objDs.setValue(0, "ACTVT_SAFETY_MUAIAS_TRPR_YN", "N");
    }

    app.lookup("grp4").redraw();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트. 
 */
function onCmb16SelectionChange(e){

    var cmb16 = e.control;

    var objDs = app.lookup("dsCaseChupList");
    if(objDs.getRowCount() == 0) {
        objDs.addRow();
    }

    if(ValueUtil.isNull(objDs.getValue(0,"CASE_MNG_NO")) && ValueUtil.isNull(objDs.getValue(0,"CASE_MNG_ODRNO"))) {
        objDs.setValue(0, "CASE_MNG_NO"   , sCaseMngNo);
        objDs.setValue(0, "CASE_MNG_ODRNO", sCaseMngOdrno);
    }

    objDs.setValue(0, "ACTVT_SAFETY_MUAIAS_EXCL_TRGT_CS_SE_CD", cmb16.value);

    app.lookup("grp4").redraw();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
    
    var cmb3 = e.control;
    
    var rowIdx = app.lookup("grd1").getSelectedRow().getIndex();
    var objDS  = app.lookup("dsChupList");
    
    if(cmb3.value == "N") {
       objDS.setValue(rowIdx, "INSPTN_YMD", "");
    }
    
    app.lookup("grp14").redraw();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e){

    var cmb2 = e.control;

    var rowIdx = app.lookup("grd2").getSelectedRow().getIndex();
    var objDS  = app.lookup("dsActvtSafetyMuaiasList");

    if(cmb2.value == "N") {
       objDS.setValue(rowIdx, "JOIN_YMD", "");
    }

    app.lookup("grp4").redraw();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange2(e){

    var cmb3 = e.control;

    var objGrd = app.lookup("grd1");
    var objDs  = objGrd.dataSet;

    var rowIdx = objGrd.getSelectedRow().getIndex();

    var dsChupResrceNoSeCd = app.lookup("dsChupResrceNoSeCd")
    var rIdx = dsChupResrceNoSeCd.findFirstRow("CMMNS_CD_VALUE == '" + cmb3.value + "'").getIndex();

    var resrceNo = dsChupResrceNoSeCd.getValue(rIdx, "ADDTNG_MNG_VALUE1"); //자원번호
    objDs.setValue(rowIdx, "RESRCE_NO", resrceNo);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 정서.행동특성검사
 */
function onCmb1SelectionChange(e){
    var cmb1 = e.control;

    var grd3   = app.lookup("grd3");
    var rowIdx = grd3.getSelectedRow().getIndex();

    var dsInspKndSeCd = app.lookup("dsInspKndSeCd");
    var rIdx = dsInspKndSeCd.findFirstRow("CMMNS_CD_VALUE == '" + cmb1.value + "'").getIndex();

    var sucdeItrvwRcordpTmptMngNo = dsInspKndSeCd.getValue(rIdx, "ADDTNG_MNG_VALUE2"); //자살면담기록지템플릿관리번호

    var dsInspSrvyList = app.lookup("dsInspSrvyList");
    dsInspSrvyList.setValue(rowIdx, "SUCDE_ITRVW_RCORDP_TMPT_MNG_NO", sucdeItrvwRcordpTmptMngNo);
}

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 * 건강검진, 청소년활동안전공제
 */
function onTab1SelectionChange(e){

    var vnSeltTabId = util.Tab.getSelectedId(app, "tab1");

    if(vnSeltTabId == "1") {        
        setDsChupRowCnt();
    } else {
        setDsActvtSafetyMuaiasRowCnt();

        onCbx2ValueChange();
    }
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx3ValueChange(e){
    var cbx3 = e.control;
    if(cbx3.value){
        app.lookup("dsCrisisScrenn").setValue(0, "CLIENA_RPT_YN", "Y");
        app.lookup("ipb9").enabled = true;
    } else {
        app.lookup("dsCrisisScrenn").setValue(0, "CLIENA_RPT_YN", "N");
        app.lookup("dsCrisisScrenn").setValue(0, "CLIENA_RPT_CN", "");
        app.lookup("ipb9").enabled = false;
    }
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx5ValueChange(e){
    var cbx5 = e.control;
    if(cbx5.value){
        app.lookup("dsCrisisScrenn").setValue(0, "OUTHFA_FTSPT_EXPMN_YN", "Y");
        app.lookup("ipb10").enabled = true;
    } else {
        app.lookup("dsCrisisScrenn").setValue(0, "OUTHFA_FTSPT_EXPMN_YN", "N");
        app.lookup("dsCrisisScrenn").setValue(0, "OUTHFA_FTSPT_EXPMN_CN", "");
        app.lookup("ipb10").enabled = false;
    }
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx6ValueChange(e){
    var cbx6 = e.control;
    if(cbx6.value){
        app.lookup("dsCrisisScrenn").setValue(0, "ETC_CRISIS_SITTN_SGN_YN", "Y");
        app.lookup("ipb11").enabled = true;
    } else {
        app.lookup("dsCrisisScrenn").setValue(0, "ETC_CRISIS_SITTN_SGN_YN", "N");
        app.lookup("dsCrisisScrenn").setValue(0, "ETC_CRISIS_SITTN_SGN_CN", "");
        app.lookup("ipb11").enabled = false;
    }
}

/*
 * "첨부파일 저장" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e){
    var btn5 = e.control;
    app.lookup("cmnsinglefileupload").send(setDtlStts);
}

function setDtlStts(stats){
    if(stats != "READ"){
        util.Control.setVisible(app, true, ["btn5", "opt16"]); // 첨부파일 저장
        popMody = true;     // 팝업 수정 가능 여부
    } else {
        util.Control.setVisible(app, false, ["btn5", "opt16"]); // 첨부파일 저장
        popMody = false;    // 팝업 수정 가능 여부
    }
}
exports.setDtlStts = setDtlStts;

/*
 * "등록" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
    var btn6 = e.control;
    
    var grd6   = app.lookup("grd6");
    var rowIdx = grd6.getSelectedRow().getIndex();
    
    var trlEmtEnvrnSeCdNm = grd6.getCellValue(rowIdx, 0);
    var inspYmd   = grd6.getCellValue(rowIdx, 1);
    
    if(trlEmtEnvrnSeCdNm == ""){
        util.Msg.alert(app, "심리정서환경척도구분을 선택하세요.");
        return;
    }    
    if(inspYmd == ""){
        util.Msg.alert(app, "검사일자를 선택하세요.");
        return;
    } else {
        if(inspYmd > vsToday) {
            util.Msg.alert(app, "검사일자는 현재일자를 벗어날 수 없습니다.");
            return;
        }
    }

    var qustnbTmptMngNo = ""; // 설문지템플릿관리번호
    var qustnbMngNo     = ""; // 설문지관리번호
    var popTitle        = ""; // 팝업타이틀

    popTitle = "심리정서환경척도";

    //TODO 설문지템플릿번호 공통코드로 추가되면 팝업타이틀 셋팅 로직 추가
    var dsInspSrvyList = app.lookup("dsInspSrvyList");    
    if(trlEmtEnvrnSeCdNm == "심리정서환경척도(13~24세용)"){
        qustnbTmptMngNo = "TM2023021000001";
    } else if(trlEmtEnvrnSeCdNm == "심리정서환경척도(9~12세용)"){
        qustnbTmptMngNo = "TM2023021000002";
    }

    var dsQusList = app.lookup("dsQusList");    
    dsQusList.setFilter("QUSTNB_TMPT_MNG_NO == '" + qustnbTmptMngNo + "'");
    
    if(dsQusList.getRowCount() > 0) {
        qustnbTmptMngNo = dsQusList.getRowData(0).QUSTNB_TMPT_MNG_NO;
        qustnbMngNo     = dsQusList.getRowData(0).QUSTNB_MNG_NO;
    }
    var dsInspSrvyList = app.lookup("dsInspSrvyList");
    var srvyRspnsMngNo = dsInspSrvyList.getRowData(rowIdx).SRVY_RSPNS_MNG_NO; // 설문응답관리번호

    inspSrvylPop(rowIdx, qustnbTmptMngNo, qustnbMngNo, srvyRspnsMngNo, popTitle, grd6.id, "N");
}

/*
 * "등록" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e){
    var btn7 = e.control;
    var grd7   = app.lookup("grd7");
    var rowIdx = grd7.getSelectedRow().getIndex();
    
    var slfrlAbilitSeCdNm = grd7.getCellValue(rowIdx, 0);
    var inspYmd   = grd7.getCellValue(rowIdx, 1);
    
    if(slfrlAbilitSeCdNm == ""){
        util.Msg.alert(app, "자립역량척도구분을 선택하세요.");
        return;
    }    
    if(inspYmd == ""){
        util.Msg.alert(app, "검사일자를 선택하세요.");
        return;
    } else {
        if(inspYmd > vsToday) {
            util.Msg.alert(app, "검사일자는 현재일자를 벗어날 수 없습니다.");
            return;
        }
    }

    var qustnbTmptMngNo = ""; // 설문지템플릿관리번호
    var qustnbMngNo     = ""; // 설문지관리번호
    var popTitle        = ""; // 팝업타이틀

    popTitle = "자립역량척도";

    //TODO 설문지템플릿번호 공통코드로 추가되면 팝업타이틀 셋팅 로직 추가
    var dsInspSrvyList = app.lookup("dsInspSrvyList");    
    if(slfrlAbilitSeCdNm == "자립역량척도(13~24세용)"){
        qustnbTmptMngNo = "TM2023021000003";
    } else if(slfrlAbilitSeCdNm == "자립역량척도(9~12세용)"){
        qustnbTmptMngNo = "TM2023021000004";
    }

    var dsQusList = app.lookup("dsQusList");    
    dsQusList.setFilter("QUSTNB_TMPT_MNG_NO == '" + qustnbTmptMngNo + "'");
    
    if(dsQusList.getRowCount() > 0) {
        qustnbTmptMngNo = dsQusList.getRowData(0).QUSTNB_TMPT_MNG_NO;
        qustnbMngNo     = dsQusList.getRowData(0).QUSTNB_MNG_NO;
    }
    var dsInspSrvyList = app.lookup("dsInspSrvyList");
    var srvyRspnsMngNo = dsInspSrvyList.getRowData(rowIdx).SRVY_RSPNS_MNG_NO; // 설문응답관리번호

    inspSrvylPop(rowIdx, qustnbTmptMngNo, qustnbMngNo, srvyRspnsMngNo, popTitle, grd7.id, "N");
}

/*
 * "등록" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    if(app.lookup("rdb2").value == "N"){
        util.Msg.alert(app, "'희망서비스조사표'의\n실시여부를 '실시'로 선택하셔야 합니다.");
    } else {
        var dsHpeSrvc = app.lookup("dsHpeSrvc");
        if(ValueUtil.isNull(app.lookup("dti9").value)){
            util.Msg.alert(app, "조사일자를 선택 하세요.");
            return;
        }
        if(popMody){
            dsHpeSrvc.setValue(0, "MODY_YN", "Y");    
        }
        
        var initValue = dsHpeSrvc.getRowData(0);
        util.Dialog.open(app, "app/drmgs/case/drmgsHpeSrvcPopup", "희망서비스 조사표", 1100, 760, function(e) {
            var dialog = e.control;
            var voReturnVal = dialog.returnValue;
            if (voReturnVal != null) {
                if(dsHpeSrvc.getRowCount() == 0){
                    dsHpeSrvc.addRow();
                }
                dsHpeSrvc.setValue(0, "EXMN_YMD", voReturnVal["EXMN_YMD"]);
                dsHpeSrvc.setValue(0, "HPE_SRVC_DIFFIC_SE_CD_NM", voReturnVal["HPE_SRVC_DIFFIC_SE_CD_NM"]);
                dsHpeSrvc.setValue(0, "HPE_SRVC_DIFFIC_ETC_CN", voReturnVal["HPE_SRVC_DIFFIC_ETC_CN"]);
                dsHpeSrvc.setValue(0, "HPE_SRVC_RANKON_GOAL_SE_CD", voReturnVal["HPE_SRVC_RANKON_GOAL_SE_CD"]);
                dsHpeSrvc.setValue(0, "HPE_SRVC_RANKSE_GOAL_SE_CD", voReturnVal["HPE_SRVC_RANKSE_GOAL_SE_CD"]);
                dsHpeSrvc.setValue(0, "HPE_SRVC_RANKTH_GOAL_SE_CD", voReturnVal["HPE_SRVC_RANKTH_GOAL_SE_CD"]);
                dsHpeSrvc.setValue(0, "HPE_SRVC_GOAL_ETC_CN", voReturnVal["HPE_SRVC_GOAL_ETC_CN"]);
                dsHpeSrvc.setValue(0, "HPE_SRVC_DMD_SE_CD_NM", voReturnVal["HPE_SRVC_DMD_SE_CD_NM"]);
                dsHpeSrvc.setValue(0, "HPE_SRVC_DMD_ETC_CN1", voReturnVal["HPE_SRVC_DMD_ETC_CN1"]);
                dsHpeSrvc.setValue(0, "HPE_SRVC_DMD_ETC_CN2", voReturnVal["HPE_SRVC_DMD_ETC_CN2"]);
                dsHpeSrvc.setValue(0, "HPE_SRVC_DMD_ETC_CN3", voReturnVal["HPE_SRVC_DMD_ETC_CN3"]);
                dsHpeSrvc.setValue(0, "HPE_SRVC_DMD_ETC_CN4", voReturnVal["HPE_SRVC_DMD_ETC_CN4"]);
                dsHpeSrvc.setValue(0, "HPE_SRVC_DMD_ETC_CN5", voReturnVal["HPE_SRVC_DMD_ETC_CN5"]);
            }
        }, initValue);
    }
}

/*
 * 데이트 인풋에서 before-value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onDti9BeforeValueChange(e){
    var dti9 = e.control;
    var dsHpeSrvc = app.lookup("dsHpeSrvc");
    if(dsHpeSrvc.getRowCount() == 0){
        dsHpeSrvc.addRow();
    }
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd3CellClick(e){
    var grd3   = app.lookup("grd3");
    if(grd3.readOnly){
        if(e.cellIndex == 2 || e.cellIndex == 5){
            var rowIdx = e.rowIndex;
            var inspKndSe = grd3.getCellValue(rowIdx, 0);
            var dsQusList      = app.lookup("dsQusList");
            var dsInspSrvyList = app.lookup("dsInspSrvyList");
            var qustnbTmptMngNo = ""; // 설문지템플릿관리번호
            var qustnbMngNo     = ""; // 설문지관리번호
            var popTitle        = ""; // 팝업타이틀
            var dsInspKndSeCd = app.lookup("dsInspKndSeCd");
            var rIdx          = dsInspKndSeCd.findFirstRow("CMMNS_CD_VALUE == '" + inspKndSe + "'").getIndex();
            if(e.cellIndex == 2){
                qustnbTmptMngNo   = dsInspKndSeCd.getValue(rIdx, "ADDTNG_MNG_VALUE1"); //설문지템플릿관리번호
            
                if(inspKndSe == "01"){
                    popTitle = "정서·행동특성검사 CPSQ";
                } else {
                    popTitle = "정서·행동특성검사 AMPQ-Ⅱ";
                }
            
                dsQusList.setFilter("QUSTNB_TMPT_MNG_NO == '" + qustnbTmptMngNo + "'");
            
                if(dsQusList.getRowCount() > 0) {
                    qustnbTmptMngNo = dsQusList.getRowData(0).QUSTNB_TMPT_MNG_NO;
                    qustnbMngNo     = dsQusList.getRowData(0).QUSTNB_MNG_NO;
                }
            
                var srvyRspnsMngNo = dsInspSrvyList.getRowData(rowIdx).SRVY_RSPNS_MNG_NO; // 설문응답관리번호
            
                inspSrvylPop(rowIdx, qustnbTmptMngNo, qustnbMngNo, srvyRspnsMngNo, popTitle, grd3.id, "N");
            } else if(e.cellIndex == 5){
                var btnEnabled = false;
                var sucdeWrtYn = dsInspSrvyList.getValue(rowIdx, "SUCDE_ITRVW_RCORDP_WRT_YN");
                if(sucdeWrtYn == "Y"){ // 자살면담기록지 작성 여부
                    qustnbTmptMngNo   = dsInspKndSeCd.getValue(rIdx, "ADDTNG_MNG_VALUE2"); //자살면담기록지템플릿관리번호
                    popTitle          = "자살면담기록지";
                    
                    dsQusList.setFilter("QUSTNB_TMPT_MNG_NO == '" + qustnbTmptMngNo + "'");
                    
                    if(dsQusList.getRowCount() > 0) {
                        qustnbTmptMngNo = dsQusList.getRowData(0).QUSTNB_TMPT_MNG_NO;
                        qustnbMngNo     = dsQusList.getRowData(0).QUSTNB_MNG_NO;
                    }
                
                    var srvyRspnsMngNo = dsInspSrvyList.getRowData(rowIdx).SRVY_RSPNS_MNG_NO2; // 설문응답관리번호2
                    
                    inspSrvylPop(rowIdx, qustnbTmptMngNo, qustnbMngNo, srvyRspnsMngNo, popTitle, grd3.id, "Y");    
                }
                
            }
        }
    }
    
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd4CellClick(e){
    var grd4   = app.lookup("grd4");
    if(grd4.readOnly){
        var rowIdx = e.rowIndex;

        var inspKndSe = grd4.getCellValue(rowIdx, 1);
        
        var dsQusList      = app.lookup("dsQusList");
        var dsInspSrvyList = app.lookup("dsInspSrvyList");
        
        var qustnbTmptMngNo = ""; // 설문지템플릿관리번호
        var qustnbMngNo     = ""; // 설문지관리번호
        var popTitle        = ""; // 팝업타이틀
        
        var dsIntnetSmrtpDgnssClSeCd = app.lookup("dsIntnetSmrtpDgnssClSeCd");
        var rIdx                     = dsIntnetSmrtpDgnssClSeCd.findFirstRow("CMMNS_CD_VALUE == '" + inspKndSe + "'").getIndex();
        qustnbTmptMngNo              = dsIntnetSmrtpDgnssClSeCd.getValue(rIdx, "ADDTNG_MNG_VALUE1"); //설문지템플릿관리번호
        
        if(inspKndSe == "03"){ // 스마트폰 중독 진단        
            popTitle = "스마트폰 중독 진단";
        } else {
            popTitle = "인터넷 중독 진단";
        }
    
        dsQusList.setFilter("QUSTNB_TMPT_MNG_NO == '" + qustnbTmptMngNo + "'");
    
        if(dsQusList.getRowCount() > 0) {
            qustnbTmptMngNo = dsQusList.getRowData(0).QUSTNB_TMPT_MNG_NO;
            qustnbMngNo     = dsQusList.getRowData(0).QUSTNB_MNG_NO;
        }
        
        var srvyRspnsMngNo = dsInspSrvyList.getRowData(rowIdx).SRVY_RSPNS_MNG_NO; // 설문응답관리번호
         
        inspSrvylPop(rowIdx, qustnbTmptMngNo, qustnbMngNo, srvyRspnsMngNo, popTitle, grd4.id, "N");
    }
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd5CellClick(e){
    var grd5 = e.control;
    if(grd5.readOnly){
        var rowIdx = e.rowIndex;
    
        var spcltyProgrmDgst = grd5.getCellValue(rowIdx, 0);
        var beffatAftfctSe   = grd5.getCellValue(rowIdx, 1);
    
        var qustnbTmptMngNo = ""; // 설문지템플릿관리번호
        var qustnbMngNo     = ""; // 설문지관리번호
        var popTitle        = ""; // 팝업타이틀
    
        var dsSpcltyProgrmDgstfnClCd = app.lookup("dsSpcltyProgrmDgstfnClCd");
        var rIdx  = dsSpcltyProgrmDgstfnClCd.findFirstRow("CMMNS_CD_VALUE == '" + spcltyProgrmDgst + "'").getIndex();
        var sCdnm = dsSpcltyProgrmDgstfnClCd.getValue(rIdx, "CMMNS_CD_VALUE_NM");
    
        popTitle = "전문 프로그램 만족도 관리 - " + sCdnm;
    
        var dsInspSrvyList = app.lookup("dsInspSrvyList");    
        if(beffatAftfctSe == "PRE") {
            qustnbTmptMngNo = dsSpcltyProgrmDgstfnClCd.getValue(rIdx, "ADDTNG_MNG_VALUE1");
            popTitle        = popTitle + " 사전";
        } else {
            qustnbTmptMngNo = dsSpcltyProgrmDgstfnClCd.getValue(rIdx, "ADDTNG_MNG_VALUE2");
            popTitle        = popTitle + " 사후";
        }
    
        var dsQusList = app.lookup("dsQusList");    
        dsQusList.setFilter("QUSTNB_TMPT_MNG_NO == '" + qustnbTmptMngNo + "'");
        
        if(dsQusList.getRowCount() > 0) {
            qustnbTmptMngNo = dsQusList.getRowData(0).QUSTNB_TMPT_MNG_NO;
            qustnbMngNo     = dsQusList.getRowData(0).QUSTNB_MNG_NO;
        }
        var dsInspSrvyList = app.lookup("dsInspSrvyList");
        var srvyRspnsMngNo = dsInspSrvyList.getRowData(rowIdx).SRVY_RSPNS_MNG_NO; // 설문응답관리번호
    
        inspSrvylPop(rowIdx, qustnbTmptMngNo, qustnbMngNo, srvyRspnsMngNo, popTitle, grd5.id, "N");
    }
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd6CellClick(e){
    var grd6 = e.control;
    if(grd6.readOnly){
        var rowIdx = e.rowIndex;
    
        var trlEmtEnvrnSeCdNm = grd6.getCellValue(rowIdx, 0);
    
        var qustnbTmptMngNo = ""; // 설문지템플릿관리번호
        var qustnbMngNo     = ""; // 설문지관리번호
        var popTitle        = ""; // 팝업타이틀
    
        popTitle = "심리정서환경척도";
    
        var dsInspSrvyList = app.lookup("dsInspSrvyList");    
        if(trlEmtEnvrnSeCdNm == "심리정서환경척도(13~24세용)"){
            qustnbTmptMngNo = "TM2023021000001";
        } else if(trlEmtEnvrnSeCdNm == "심리정서환경척도(9~12세용)"){
            qustnbTmptMngNo = "TM2023021000002";
        }
    
        var dsQusList = app.lookup("dsQusList");    
        dsQusList.setFilter("QUSTNB_TMPT_MNG_NO == '" + qustnbTmptMngNo + "'");
        
        if(dsQusList.getRowCount() > 0) {
            qustnbTmptMngNo = dsQusList.getRowData(0).QUSTNB_TMPT_MNG_NO;
            qustnbMngNo     = dsQusList.getRowData(0).QUSTNB_MNG_NO;
        }
        var dsInspSrvyList = app.lookup("dsInspSrvyList");
        var srvyRspnsMngNo = dsInspSrvyList.getRowData(rowIdx).SRVY_RSPNS_MNG_NO; // 설문응답관리번호
    
        inspSrvylPop(rowIdx, qustnbTmptMngNo, qustnbMngNo, srvyRspnsMngNo, popTitle, grd6.id, "N");
    }
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd7CellClick(e){
    var grd7 = e.control;
    if(grd7.readOnly){
        var rowIdx = e.rowIndex;
    
        var slfrlAbilitSeCdNm = grd7.getCellValue(rowIdx, 0);
    
        var qustnbTmptMngNo = ""; // 설문지템플릿관리번호
        var qustnbMngNo     = ""; // 설문지관리번호
        var popTitle        = ""; // 팝업타이틀
    
        popTitle = "자립역량척도";
    
        var dsInspSrvyList = app.lookup("dsInspSrvyList");    
        if(slfrlAbilitSeCdNm == "자립역량척도(13~24세용)"){
            qustnbTmptMngNo = "TM2023021000003";
        } else if(slfrlAbilitSeCdNm == "자립역량척도(9~12세용)"){
            qustnbTmptMngNo = "TM2023021000004";
        }
    
        var dsQusList = app.lookup("dsQusList");    
        dsQusList.setFilter("QUSTNB_TMPT_MNG_NO == '" + qustnbTmptMngNo + "'");
        
        if(dsQusList.getRowCount() > 0) {
            qustnbTmptMngNo = dsQusList.getRowData(0).QUSTNB_TMPT_MNG_NO;
            qustnbMngNo     = dsQusList.getRowData(0).QUSTNB_MNG_NO;
        }
        var dsInspSrvyList = app.lookup("dsInspSrvyList");
        var srvyRspnsMngNo = dsInspSrvyList.getRowData(rowIdx).SRVY_RSPNS_MNG_NO; // 설문응답관리번호
    
        inspSrvylPop(rowIdx, qustnbTmptMngNo, qustnbMngNo, srvyRspnsMngNo, popTitle, grd7.id, "N");
    }
}

/*
 * 라디오 버튼에서 before-selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change를 발생합니다.
 * 아동학대
 */
function onRdb1BeforeSelectionChange(e){
    var rdb1 = e.control;
    if(e.newSelection.value == "N"){
        var dsCrisisScrenn = app.lookup("dsCrisisScrenn");
        if(!ValueUtil.isNull(dsCrisisScrenn.getValue(0, "CRISIS_SCRENN_CN"))){
            util.Msg.alert(app, "'아동학대 위기상황 보고'가 이미 등록되어 있습니다.");
            e.preventDefault();
        }
    }
}

/*
 * 라디오 버튼에서 before-selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change를 발생합니다.
 * 희망서비스조사표
 */
function onRdb2BeforeSelectionChange(e){
    var rdb2 = e.control;
    if(e.newSelection.value == "N"){
        var hpeSrvc = app.lookup("dsHpeSrvc").getValue(0, "HPE_SRVC_RANKON_GOAL_SE_CD");
        if(!ValueUtil.isNull(hpeSrvc)) {
            util.Msg.alert(app, "'희망서비스조사표'가 이미 등록되어 있습니다.");
            e.preventDefault();
        }
    }
}

/*
 * 사용자 정의 컨트롤에서 beforeInsert 이벤트 발생 시 호출.
 * 신규버튼 클릭전 호출 이벤트(신규 행 추가전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid7BeforeInsert(e){
    var comBtnGrid7 = e.control;
    var rowCnt = app.lookup("grd7").getRowCount();
    if(rowCnt >= 2){
        util.Msg.alert(app, "'자립역량척도'는 2건까지 입력 가능합니다.");
        e.preventDefault();
    }
}
