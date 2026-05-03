/************************************************
 * @파일명 : 스크롤 프레임.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 2:39:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  [2022.6.28, Kim MyeongHee] 디자인수정
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var caseMngNo = "";
var caseMngOdrno = "";

//=================================================================================
// [Function]
//================================================================================= 	
/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doOnLoad(psStatus){
    
    util.Submit.send(app, 'subOnLoad', function(pbSuccess) {
        if (pbSuccess) {
            doList();
        }
    });
}


/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            var dsHlistYngbgsList = app.lookup("dsHlistYngbgsList");
            var dsList = app.lookup("dsList");

            if (dsList.getRowCount() == 0 && dsHlistYngbgsList.getRowCount() == 0){
                util.Control.setVisible(app, false , ["grpData"]);
            } else {
                util.Control.setVisible(app, true , ["grpData"]);

                if(dsHlistYngbgsList.getRowCount() == 0){
                    util.Tab.setVisibleTabItem(app, "tabContents", 1, false);
                    util.Tab.setVisibleTabItem(app, "tabContents", 2, false);
                    util.Tab.setVisibleTabItem(app, "tabContents", 3, false);
                } else {

                    if (dsHlistYngbgsList.getValue(0, "QUSTNB_SHAPE3") == "1") {
                        util.Tab.setVisibleTabItem(app, "tabContents", 3, true);
                        util.Tab.setSelectedTabItemById(app, "tabContents", 3);
                    }

                    if (dsHlistYngbgsList.getValue(0, "QUSTNB_SHAPE2") == "1") {
                        util.Tab.setVisibleTabItem(app, "tabContents", 2, true);
                        util.Tab.setSelectedTabItemById(app, "tabContents", 2);
                    }

                    if (dsHlistYngbgsList.getValue(0, "QUSTNB_SHAPE1") == "1") {
                        util.Tab.setVisibleTabItem(app, "tabContents", 1, true);
                        util.Tab.setSelectedTabItemById(app, "tabContents", 1);
                    }
                
                    doList3();
                }
        
                if(dsList.getRowCount() == 0){
                    util.Tab.setVisibleTabItem(app, "tabContents", 4, false);
                } else {
                    util.Tab.setVisibleTabItem(app, "tabContents", 4, true);
                    util.Tab.setSelectedTabItemById(app, "tabContents", 4);
                    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");
                    if (dsDgnssScoreList.getRowCount() > 0) {
                        if (ValueUtil.isNull(dsDgnssScoreList.getValue(0, "DGNSS_SCORETOT"))) {
                            dsDgnssScoreList.setValue(0, "DGNSS_SCOREAR", dsList.getValue(0, "LTRN_INTNET_DGNSS_SE_CD"));
                        }
    
                        if (ValueUtil.isNull(dsDgnssScoreList.getValue(1, "DGNSS_SCORETOT"))) {
                            dsDgnssScoreList.setValue(1, "DGNSS_SCOREAR", dsList.getValue(0, "LTRN_SMRTP_DGNSS_SE_CD"));
                        }
                    }
                }
            }
            
        }
        util.Control.redraw(app, "grpData");
        
    });
}

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태
 */
function doList3(psStatus){
    
    var dmSearch = app.lookup("dmSearch");
    var dsQustnbKnd = app.lookup("dsQustnbKnd");
    var dsSrvyParam = app.lookup("dsSrvyParam");
    
    dmSearch.setValue("CASE_MNG_NO", caseMngNo);
    dmSearch.setValue("CASE_MNG_ODRNO", caseMngOdrno);
    
    util.Submit.send(app, "subList3", function(pbSuccess) {
        if (pbSuccess) {

            var dsSrvyHlisk = app.lookup("dsSrvyHlisk");
            for (var i = 0; i < dsSrvyHlisk.getRowCount(); i++) {
                var optRspns = app.lookup("optHliskRspns" + (i+1).toString());
                if (i == 0 ) {
                    optRspns.value = dsSrvyHlisk.getValue(i, "QESITM_RSPNS_CN");
                } else {
                    optRspns.value = dsSrvyHlisk.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                }
            }

            var dsSrvyHlisk2 = app.lookup("dsSrvyHlisk2");
            for (var i = 0; i < dsSrvyHlisk2.getRowCount(); i++) {
                var optRspns = app.lookup("optHliskRspns" + (i+21).toString());
                if (i == 0 ) {
                    optRspns.value = dsSrvyHlisk2.getValue(i, "QESITM_RSPNS_CN");
                } else {
                    optRspns.value = dsSrvyHlisk2.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                }
            }

            var dsSrvyHlisk3 = app.lookup("dsSrvyHlisk3");
            for (var i = 0; i < dsSrvyHlisk3.getRowCount(); i++) {
                var optRspns = app.lookup("optHliskRspns" + (i+31).toString());
                if (i == 0 ) {
                    optRspns.value = dsSrvyHlisk3.getValue(i, "QESITM_RSPNS_CN");
                } else {
                    optRspns.value = dsSrvyHlisk3.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                }
            }
        }
            
        util.Control.redraw(app, "grpData");
                
    });
}


//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
            util.Control.redraw(app, "grpCont5");
        }
    });
}


/**
 * 팝업 조건에 따라 CRUD 적용
 * @param String msCrudType : READ, UPDATE, CREATE  
 */
function setDtlStts(msCrudType){
    
    console.log(msCrudType);
    
    if(msCrudType == "READ") {
        util.Control.setEnable(app, false, ["btnAftfctInsp1", "btnAftfctInsp2", "btnAftfctInsp3", "btnKsExam", "btnChildrExam"]);//버튼제어
        util.Control.setEnable(app, false, ["btnIntnetSlf", "btnIntnetObsrvr", "btnSmrtpSlf", "btnSmrtpObsrvr"]);//버튼제어
        
    } else if(msCrudType == "UPDATE") {
        util.Control.setEnable(app, true, ["btnAftfctInsp1", "btnAftfctInsp2", "btnAftfctInsp3", "btnKsExam", "btnChildrExam"]);//버튼제어
        util.Control.setEnable(app, true, ["btnIntnetSlf", "btnIntnetObsrvr", "btnSmrtpSlf", "btnSmrtpObsrvr"]);//버튼제어
        
        var dsList = app.lookup("dsList");
        if(dsList.getRowCount() > 0){
          var dsDgnssScoreList = app.lookup("dsDgnssScoreList");
          if (dsDgnssScoreList.getRowCount() > 2) {
              util.Control.setEnable(app, true, ["btnIntnetObsrvr", "btnSmrtpObsrvr"]);//버튼제어
          } else {
            util.Control.setEnable(app, false, ["btnIntnetObsrvr", "btnSmrtpObsrvr"]);//버튼제어
          } 
       }
    }

}
exports.setDtlStts = setDtlStts;


function callList(poData1, poData2){  
    caseMngNo = poData1;
    caseMngOdrno = poData2;
//    util.DataSet.setValue(app, "dsHlistYngbgsList", 0, "CASE_MNG_NO", poData1); // 사례관리번호
//    util.DataSet.setValue(app, "dsHlistYngbgsList", 0, "CASE_MNG_ODRNO", poData2); //사례관리차수
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("CASE_MNG_NO", poData1);
    dmListParam.setValue("CASE_MNG_ODRNO", poData2);
//    doList();
    doOnLoad();
    
    var msCrudType = app.getHostAppInstance().getAppProperty("msCrudType");
    setDtlStts(msCrudType);    
    
}
exports.callList = callList;


function chkVal(){
    
    var dsHlistYngbgsList = app.lookup("dsHlistYngbgsList");
    if (dsHlistYngbgsList.getRowCount() > 0) {
        if (dsHlistYngbgsList.getValue(0, "QUSTNB_SHAPE1") == "1") {  //자살
            var dsSrvyHlisk = app.lookup("dsSrvyHlisk");
            if (ValueUtil.isNull(dsSrvyHlisk.getValue(1, "QESITM_SINGL_RSPNS_VALUE"))) {
                util.Msg.alert(app, "고위기 청소년 (자살)은  필수입니다.");
                return false;
            }
        }

        if (dsHlistYngbgsList.getValue(0, "QUSTNB_SHAPE2") == "1") { //자해
            var dsSrvyHlisk2 = app.lookup("dsSrvyHlisk2");
            if (ValueUtil.isNull(dsSrvyHlisk2.getValue(1, "QESITM_SINGL_RSPNS_VALUE"))) {
                util.Msg.alert(app, "고위기 청소년 (자해)은  필수입니다.");
                return false;
            }
        }

        if (dsHlistYngbgsList.getValue(0, "QUSTNB_SHAPE3") == "1") { //폭력
            var dsSrvyHlisk3 = app.lookup("dsSrvyHlisk3");
            if (ValueUtil.isNull(dsSrvyHlisk3.getValue(1, "QESITM_SINGL_RSPNS_VALUE"))) {
                util.Msg.alert(app, "고위기 청소년 (폭력)은  필수입니다.");
                return false;
            }
        }
                
    }

//    var dsList = app.lookup("dsList");
//    if (dsList.getRowCount() > 0) { //인터넷중독 대상자 정보가 있을 때만 check
//        if(ValueUtil.isNull(app.lookup("rdbIntnetAddc").value)){
//            util.Msg.alert(app, "미디어과의존 위험도(사후) \n인터넷중독은 필수입니다.");
//            return false;
//        }
//        
//        if(ValueUtil.isNull(app.lookup("rdbSmrtpAddc").value)){
//            util.Msg.alert(app, "미디어과의존 위험도(사후) \n스마트폰중독은 필수입니다.");
//            return false;
//        }
//    }

    var dsList2 = app.lookup("dsList2");
    dsList2.addRow();
    dsList2.setValue(0, "CASE_MNG_NO", caseMngNo);
    dsList2.setValue(0, "CASE_MNG_ODRNO", caseMngOdrno);
    
    return true;
}
exports.chkVal = chkVal;

/*
 * "사후검사" 버튼(btnAftfctInsp1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAftfctInsp1Click(e){
    var btnAftfctInsp1 = e.control;

    var rdbPtcptnYn1 = app.lookup("rdbPtcptnYn1");
    
    if (rdbPtcptnYn1.value != "Y") {
        util.Msg.alert(app, "참여  선택을 먼저 해주세요.");
        rdbPtcptnYn1.focus();
        return false;
    }

    var dsSrvyHlisk = app.lookup("dsSrvyHlisk");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = "";                        //설문지관리번호

    if (dsSrvyHlisk.getRowCount() > 0 ) {  //조회 또는 설문지 생성시 존재하는 설문지 번호를 가져 온다
        qustnbMngNo = dsSrvyHlisk.getValue(0, "CASE_MNG_NO");
    }

    var headerTitle = "고위기 청소년 사후관리 사후검사(자살)";

    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE2"),
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvyHlisk,
        "QUSTNB_TMPT_NM": headerTitle,
        "QUSTNB_NM": "고위기",
    };
    
    util.Dialog.open(app, "app/cysns/casemng/casereg/srvcEvlPopup", headerTitle, 940, 760, function(e) {
        //QESITM_SINGL_RSPNS_VALUE

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)){
            
            if (voReturnVal.rtnType == "Save" ) {
                for (var i = 0; i <voReturnVal.dsList.getRowCount(); i++) {
                    var optRspns = app.lookup("optHliskRspns" + (i+1).toString());
                    if (i == 0 ) {
                        optRspns.value = voReturnVal.dsList.getValue(i, "QESITM_RSPNS_CN");
                    } else {
                        optRspns.value = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                    }
                }
                        
                //고위기 설문
                app.lookup("dsSrvyHlisk").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmHlisk").build(voReturnVal.ds2.getRowDataRanged());
            }
            
        } 
        
    }, initValue);
    
}

/*
 * "사후검사" 버튼(btnAftfctInsp2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAftfctInsp2Click(e){
    var btnAftfctInsp2 = e.control;

    var rdbPtcptnYn2 = app.lookup("rdbPtcptnYn2");
    
    if (rdbPtcptnYn2.value != "Y") {
        util.Msg.alert(app, "참여  선택을 먼저 해주세요.");
        rdbPtcptnYn2.focus();
        return false;
    }

    var dsSrvyHlisk2 = app.lookup("dsSrvyHlisk2");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = "";                        //설문지관리번호

    if (dsSrvyHlisk2.getRowCount() > 0 ) {  //조회 또는 설문지 생성시 존재하는 설문지 번호를 가져 온다
        qustnbMngNo = dsSrvyHlisk2.getValue(0, "CASE_MNG_NO");
    }

    var headerTitle = "고위기 청소년 사후관리 사후검사(자해)";

    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE2"),
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvyHlisk2,
        "QUSTNB_TMPT_NM": headerTitle,
        "QUSTNB_NM": "고위기",
    };
    
    
    util.Dialog.open(app, "app/cysns/casemng/casereg/srvcEvlPopup", headerTitle, 940, 760, function(e) {
        //QESITM_SINGL_RSPNS_VALUE

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)){
            
            if (voReturnVal.rtnType == "Save" ) {
                for (var i = 0; i <voReturnVal.dsList.getRowCount(); i++) {
                    var optRspns = app.lookup("optHliskRspns" + (i+21).toString());
                    if (i == 0 ) {
                        optRspns.value = voReturnVal.dsList.getValue(i, "QESITM_RSPNS_CN");
                    } else {
                        optRspns.value = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                    }
                }
                        
                //고위기 설문
                app.lookup("dsSrvyHlisk2").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmHlisk2").build(voReturnVal.ds2.getRowDataRanged());
            }
            
        } 
        
    }, initValue);

}

/*
 * "사후검사" 버튼(btnAftfctInsp3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAftfctInsp3Click(e){
    var btnAftfctInsp3 = e.control;

    var rdbPtcptnYn3 = app.lookup("rdbPtcptnYn3");
    
    if (rdbPtcptnYn3.value != "Y") {
        util.Msg.alert(app, "참여  선택을 먼저 해주세요.");
        rdbPtcptnYn3.focus();
        return false;
    }

    var dsSrvyHlisk3 = app.lookup("dsSrvyHlisk3");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = "";                        //설문지관리번호

    if (dsSrvyHlisk3.getRowCount() > 0 ) {  //조회 또는 설문지 생성시 존재하는 설문지 번호를 가져 온다
        qustnbMngNo = dsSrvyHlisk3.getValue(0, "CASE_MNG_NO");
    }

    var headerTitle = "고위기 청소년 사후관리 사후검사(폭력)";
    
    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE2"),
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvyHlisk3,
        "QUSTNB_TMPT_NM": headerTitle,
        "QUSTNB_NM": "고위기",
    };
    
    util.Dialog.open(app, "app/cysns/casemng/casereg/srvcEvlPopup", headerTitle, 940, 760, function(e) {
        //QESITM_SINGL_RSPNS_VALUE

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)){
            
            if (voReturnVal.rtnType == "Save" ) {
                for (var i = 0; i <voReturnVal.dsList.getRowCount(); i++) {
                    var optRspns = app.lookup("optHliskRspns" + (i+31).toString());
                    if (i == 0 ) {
                        optRspns.value = voReturnVal.dsList.getValue(i, "QESITM_RSPNS_CN");
                    } else {
                        optRspns.value = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                    }
                }
                        
                //고위기 설문
                app.lookup("dsSrvyHlisk3").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmHlisk3").build(voReturnVal.ds2.getRowDataRanged());
            }
        } 
        
    }, initValue);
    
}

/*
 * "자가진단 등록" 버튼(btnIntnetSlf)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnIntnetSlfClick(e){
    var btnIntnetSlf = e.control;

    var dsList = app.lookup("dsList"); //인터넷대상자
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    var initValue = {
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(3, "ADDTNG_MNG_VALUE1"),
        "SCHL_SE_CD" : dsList.getValue(0, "SCHL_SE_CD"),
        "dsDgnssScoreList" : dsDgnssScoreList,
        "dgnssExmn" : 0
    };
    
    util.Dialog.open(app, "app/cysns/casemng/casetrmn/kInspPopup", "인터넷자가진단 등록", 1000, 760, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save") {
                
                var columnNames = dsDgnssScoreList.getColumnNames();

                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {
                    
                    var rspnsValue = Number(voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));
                    
                    dsDgnssScoreList.setValue(0, columnNames[i+2], rspnsValue);
                    
                }

                dsDgnssScoreList.setValue(0, "DGNSS_SCORETOT", voReturnVal.intnetTot);
                dsDgnssScoreList.setValue(0, "DGNSS_SCOREA1", voReturnVal.intnetA1);
                dsDgnssScoreList.setValue(0, "DGNSS_SCOREA2", voReturnVal.intnetA2);
                dsDgnssScoreList.setValue(0, "DGNSS_SCOREA3", voReturnVal.intnetA3);
                dsDgnssScoreList.setValue(0, "DGNSS_SCOREA4", voReturnVal.intnetA4);
                dsDgnssScoreList.setValue(0, "DGNSS_SCOREAR", voReturnVal.intnetResult);
//                dsDgnssScoreList.setValue(0, "SCHL_SE_CD", voReturnVal.gradeSe);
                    
                app.lookup("rdbIntnetAddc").value = voReturnVal.intnetResult; //인터넷진단결과
                
                if (ValueUtil.isNull(dsList.getValue(0, "SCHL_SE_CD"))) {
                    dsList.setValue(0, "SCHL_SE_CD", voReturnVal.gradeSe);
                }

                util.Control.redraw(app, "grp5");
                
            }    
            
        } 
        
    }, initValue);

}

/*
 * "관찰자진단등록" 버튼(btnIntnetObsrvr)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnIntnetObsrvrClick(e){
    var btnIntnetObsrvr = e.control;

    var dsList = app.lookup("dsList"); //인터넷대상자
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    var initValue = {
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(3, "ADDTNG_MNG_VALUE1"),
        "SCHL_SE_CD" : dsList.getValue(0, "SCHL_SE_CD"),
        "dsDgnssScoreList" : dsDgnssScoreList,
        "dgnssExmn" : 2
    };
    
    util.Dialog.open(app, "app/cysns/casemng/casetrmn/kObsrvrPopup", "인터넷관찰자진단 등록", 1000, 760, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save") {
                
                var columnNames = dsDgnssScoreList.getColumnNames();

                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {
                    
                    var rspnsValue = Number(voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));
                    
                    dsDgnssScoreList.setValue(2, columnNames[i+2], rspnsValue);
                    
                }

                dsDgnssScoreList.setValue(2, "DGNSS_SCORETOT", voReturnVal.intnetTot);
                dsDgnssScoreList.setValue(2, "DGNSS_SCOREA1", voReturnVal.intnetA1);
                dsDgnssScoreList.setValue(2, "DGNSS_SCOREA2", voReturnVal.intnetA2);
                dsDgnssScoreList.setValue(2, "DGNSS_SCOREA3", voReturnVal.intnetA3);
                dsDgnssScoreList.setValue(2, "DGNSS_SCOREA4", voReturnVal.intnetA4);
                dsDgnssScoreList.setValue(2, "DGNSS_SCOREAR", voReturnVal.intnetResult);
                dsDgnssScoreList.setValue(2, "SCHL_SE_CD", voReturnVal.gradeSe);

                if (ValueUtil.isNull(dsList.getValue(0, "SCHL_SE_CD"))) {
                    dsList.setValue(0, "SCHL_SE_CD", voReturnVal.gradeSe);
                }
                    
                util.Control.redraw(app, "grp5");
                //app.lookup("rdbIntnetAddc").value = voReturnVal.intnetResult; //인터넷진단결과
            }    
            
        } 
        
    }, initValue);
    
}

/*
 * "자가진단 등록" 버튼(btnSmrtpSlf)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSmrtpSlfClick(e){
    var btnSmrtpSlf = e.control;

    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    var initValue = {
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(3, "ADDTNG_MNG_VALUE2"),
        "dsDgnssScoreList" : dsDgnssScoreList,
        "dgnssExmn" : 1
    };
    
    util.Dialog.open(app, "app/cysns/casemng/casetrmn/sInspPopup", "스마트폰자가진단 등록", 1000, 760, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save") {
                
                var columnNames = dsDgnssScoreList.getColumnNames();

                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {
                    
                    var rspnsValue = Number(voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));
                    
                    dsDgnssScoreList.setValue(1, columnNames[i+2], rspnsValue);
                }

                dsDgnssScoreList.setValue(1, "DGNSS_SCORETOT", voReturnVal.intnetTot);
                dsDgnssScoreList.setValue(1, "DGNSS_SCOREA1", voReturnVal.intnetA1);
                dsDgnssScoreList.setValue(1, "DGNSS_SCOREA2", voReturnVal.intnetA2);
                dsDgnssScoreList.setValue(1, "DGNSS_SCOREA3", voReturnVal.intnetA3);
                dsDgnssScoreList.setValue(1, "DGNSS_SCOREA4", voReturnVal.intnetA4);
                dsDgnssScoreList.setValue(1, "DGNSS_SCOREAR", voReturnVal.intnetResult);
                    
                app.lookup("rdbSmrtpAddc").value = voReturnVal.intnetResult; //스마트폰진단결과
            }    
        } 
        
    }, initValue);
    
}

/*
 * "관찰자진단 등록" 버튼(btnSmrtpObsrvr)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSmrtpObsrvrClick(e){
    var btnSmrtpObsrvr = e.control;

    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    var initValue = {
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(3, "ADDTNG_MNG_VALUE2"),
        "dsDgnssScoreList" : dsDgnssScoreList,
        "dgnssExmn" : 3
    };
    
    util.Dialog.open(app, "app/cysns/casemng/casetrmn/sObsrvrPopup", "스마트폰관찰진단 등록", 1000, 760, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save") {
                
                var columnNames = dsDgnssScoreList.getColumnNames();

                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {
                    
                    var rspnsValue = Number(voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));
                    
                    dsDgnssScoreList.setValue(3, columnNames[i+2], rspnsValue);
                }

                dsDgnssScoreList.setValue(3, "DGNSS_SCORETOT", voReturnVal.intnetTot);
                dsDgnssScoreList.setValue(3, "DGNSS_SCOREA1", voReturnVal.intnetA1);
                dsDgnssScoreList.setValue(3, "DGNSS_SCOREA2", voReturnVal.intnetA2);
                dsDgnssScoreList.setValue(3, "DGNSS_SCOREA3", voReturnVal.intnetA3);
                dsDgnssScoreList.setValue(3, "DGNSS_SCOREA4", voReturnVal.intnetA4);
                dsDgnssScoreList.setValue(3, "DGNSS_SCOREAR", voReturnVal.intnetResult);
                    
                app.lookup("rdbSmrtpAddc").value = voReturnVal.intnetResult; //스마트폰진단결과
            }    
        } 
        
    }, initValue);
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbIntnetAddcSelectionChange(e){
    var rdbIntnetAddc = e.control;

    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    if (rdbIntnetAddc.value != dsDgnssScoreList.getValue(0, "DGNSS_SCOREAR") ) { //미파악 직접입력
        
        var columnNames = dsDgnssScoreList.getColumnNames();

        for (var i = 0; i < 21; i++) {
            dsDgnssScoreList.setValue(0, columnNames[i+2], "");
        }
    
        dsDgnssScoreList.setValue(0, "DGNSS_SCOREAR", rdbIntnetAddc.value);    
    }
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbSmrtpAddcSelectionChange(e){
    var rdbSmrtpAddc = e.control;

    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    if (rdbSmrtpAddc.value != dsDgnssScoreList.getValue(1, "DGNSS_SCOREAR") ) { //
        
        var columnNames = dsDgnssScoreList.getColumnNames();

        for (var i = 0; i < 21; i++) {
            dsDgnssScoreList.setValue(1, columnNames[i+2], "");
        }
    
        dsDgnssScoreList.setValue(1, "DGNSS_SCOREAR", rdbSmrtpAddc.value);    
    }
    
}
