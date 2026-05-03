/************************************************
 * cysns003_p.js
 * Created at 2021. 11. 29. 오후 1:45:43.
 *
 * @author Kong.Moon.Soo
 * [2022.6.28, Kim MyeongHee] 디자인수정
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var sCaseMngNo = ""; //사례번호
var sCaseMngOdrno = ""; //사례번호차수

var sResrceNo= "";   //자원번호
var sSrvcPvsnNo= ""; //서비스제공번호

//=================================================================================
// [Function]
//=================================================================================     

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(){
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            var dsList = app.lookup("dsList");
            if(dsList.getRowCount() == 0){
                //dsList.addRow();
                //dsList.setValue(0, "CASE_MNG_NO", sCaseMngNo);
                //dsList.setValue(0, "CASE_MNG_ODRNO", sCaseMngOdrno);
                util.Control.setVisible(app, false, ["grpCont1","grpCont2","grpCont3"]);  //미디어 화면 invisible
            }

            onRdb4SelectionChange();
        }
    });
}


/**
 * 사례정보 조회
 * @param poData1, poData2 : 사례관리번호, 사례관리차수  
 */
function callList(poData1, poData2){  
    sCaseMngNo = poData1;
    sCaseMngOdrno = poData2;
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("CASE_MNG_NO", poData1);
    dmListParam.setValue("CASE_MNG_ODRNO", poData2);
    doList();
    
    var msCrudType = app.getHostAppInstance().getAppProperty("msCrudType");
    setDtlStts(msCrudType);    
    
}
exports.callList = callList;

/**
 * validation check
 * @param   
 */
function chkVal(){

    var dsList3 = app.lookup("dsList3");
    if (dsList3.getRowCount() > 0) {
        if (!util.validate(app, "grdList3")) return false;
    }
    
    return true;
}
exports.chkVal = chkVal;

/*
 * 실행목록 -> 해당 항목 클릭
 * 실행상세 -> 자원제공서비스명 선택시 결과 (심리검사용)
 */
function srvcCall(poData1, poData2) {  //자원번호, 서비스제공번호
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("RESRCE_NO", poData1);
    
    //return true;
    
    sResrceNo= poData1;   //자원번호
    sSrvcPvsnNo= poData2; //서비스제공번호

    //조회 서브미션 호출
    util.Submit.send(app, "subList4", function(pbSuccess){
        if(pbSuccess) {
            var dsList4 = app.lookup("dsList4");
            if(dsList4.getRowCount() == 0){
                util.Control.setVisible(app, false, ["grpCont4"]);  //심리검사 invisible
            } else {
                util.Control.setVisible(app, true, ["grpCont4"]);  //심리검사 visible

                //심리검사 코드 필터
//                var dsTrlResultMlsfc = app.lookup("dsTrlResultMlsfc");
//                var srvcResrce = dsList4.getValue(0, "SRVC_RESRCE_SCLAS_SE_CD");
//                dsTrlResultMlsfc.clearFilter();
//                dsTrlResultMlsfc.setFilter("ADDTNG_MNG_VALUE3 == '" + srvcResrce + "'");

                //서비스제공번호에 맞는 심리검사
                var dsList3 = app.lookup("dsList3");
                dsList3.clearFilter();
                var filterSrvcNo = poData2;
                var filterResrceNo = poData1;
                dsList3.setFilter("SRVC_PVSN_NO == '" + filterSrvcNo + "' && RESRCE_NO == '" + filterResrceNo + "'");
            }
        }
    });

}
exports.srvcCall = srvcCall;

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function getTpprNo(){
    
    var trprInfoNo = "";
    //대상자기본정보 - 대상자정보번호
    app.getHostAppInstance().getHostAppInstance().getAllDataControls().forEach(function(ctrl) {
        if(ctrl.type == "dataset") {
            if(ctrl.id == "dsDetailInfo") {
                trprInfoNo  = ctrl.getValue(0, "TRPR_INFO_NO");
            }
        }
    });
    
    return trprInfoNo;
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    var voInitValue = app.getHostProperty("initValue");
    
    app.lookup("dsList").clearData();
    app.lookup("dsList2").clearData();
    app.lookup("dsList3").clearData();
    app.lookup("dsList4").clearData();
    
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            var dsList = app.lookup("dsList");
            if(dsList.getRowCount() == 0){
                dsList.addRow();
            }
        }
    });
}

/**
 * 팝업 조건에 따라 CRUD 적용
 * @param String msCrudType : READ, UPDATE, CREATE  
 */
function setDtlStts(msCrudType){

    console.log("setDtlStts : " + msCrudType);

    
    if(msCrudType == "READ") {
        util.Control.setEnable(app, false, ["btnSaveMdlrt"]);//버튼제어
    } else if(msCrudType == "UPDATE") {
        util.Control.setEnable(app, true, ["btnSaveMdlrt"]);//버튼제어
    }

}
exports.setDtlStts = setDtlStts;


/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb4SelectionChange(e){
    
    var dsList2 = app.lookup("dsList2");
    var txaPicOpin = app.lookup("txaPicOpin").value;
    var txaMdlrtResultOpin = app.lookup("txaMdlrtResultOpin").value;
    
    var vcGrpFomLot = app.lookup("grpMediaaTrpr").getLayout();

    if(app.lookup("rdb4").value == "Y"){

        vcGrpFomLot.setRowVisible(1, true);

        util.Control.setVisible(app, true, "grpCont2");
        util.Control.setVisible(app, true, "grpCont3");
        
    } else {
        if (dsList2.getRowCount() > 0 || !ValueUtil.isNull(txaPicOpin) || !ValueUtil.isNull(txaMdlrtResultOpin)) {
            
            util.Msg.confirm(app, "등록된 데이타가 삭제 됩니다.\n 계속 진행 하시겠습니까?", null, function() {
                vcGrpFomLot.setRowVisible(1, false);
        
                util.Control.setVisible(app, false, "grpCont2");
                util.Control.setVisible(app, false, "grpCont3");
                
                for (var i = 0; i < dsList2.getRowCount(); i++) {
                    dsList2.deleteRow(i);
                }
                app.lookup("txaPicOpin").value = "";
                app.lookup("txaMdlrtResultOpin").value = "";
                app.lookup("rdb4").value = "N"
                
            }, 
                app.lookup("rdb4").value = "Y"
            );
        } else {
            vcGrpFomLot.setRowVisible(1, false);
    
            util.Control.setVisible(app, false, "grpCont2");
            util.Control.setVisible(app, false, "grpCont3");
            
            for (var i = 0; i < dsList2.getRowCount(); i++) {
                dsList2.deleteRow(i);
            }
            app.lookup("txaPicOpin").value = "";
            app.lookup("txaMdlrtResultOpin").value = "";
        }
    }

    util.Control.redraw(app, "grpCont1");
    util.Control.redraw(app, "grpCont2");
    util.Control.redraw(app, "grpCont3");
    util.Control.redraw(app, "rdb4");
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComGridBtnInsert(e){
    var comGridBtn = e.control;
    var grdList = app.lookup("grdList");
    var selectedRow = grdList.getSelectedRow().getIndex();
    var dsList2 = app.lookup("dsList2"); 
    dsList2.setValue(selectedRow, "CASE_MNG_NO", sCaseMngNo);
    dsList2.setValue(selectedRow, "CASE_MNG_ODRNO", sCaseMngOdrno);
}


/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComGridBtn2Insert(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnGrid
     */
    var comGridBtn2 = e.control;
    var grdList3 = app.lookup("grdList3");
    var selectedRow = grdList3.getSelectedRow().getIndex();
    
    var dsList3 = app.lookup("dsList3");
    dsList3.setValue(selectedRow, "RESRCE_NO", sResrceNo);
    dsList3.setValue(selectedRow, "SRVC_PVSN_NO", sSrvcPvsnNo);
    dsList3.setValue(selectedRow, "CASE_MNG_NO", sCaseMngNo);
    dsList3.setValue(selectedRow, "CASE_MNG_ODRNO", sCaseMngOdrno);
    dsList3.setValue(selectedRow, "TRPR_INFO_NO", getTpprNo());
    
}


/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    var rowIndex = app.lookup("grdList3").getSelectedRowIndex();
    var trlInspmlsfc = app.lookup("grdList3").getSelectedRow().getRowData()["TRL_INSP_RESULT_MLSFC_SE_CD"];
    var mngNo = app.lookup("grdList3").getSelectedRow().getRowData()["TRL_INSP_MNG_NO"];
    
    if (ValueUtil.isNull(trlInspmlsfc)) {
        util.Msg.alert(app, "검사종류를 선택 해주세요.");
        return false;
    }
    
    var initValue = {
        "TRL_INSP_MNG_NO" : mngNo
    };
    
    var appId = getAppId(trlInspmlsfc);
    
    util.Dialog.open(app, appId, "심리검사", 960, 740, function(e){
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            var dsList3 = app.lookup("dsList3");
            
            //리턴값 설정
            dsList3.setValue(rowIndex, "TRL_INSP_MNG_NO", voReturnVal["trlInspMngNo"]);//대상자번호
            
            util.Control.redraw(app, "grpCont4");
        }
        
    }, initValue);
    
}

/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function getAppId(psTrlInst) {
    
    var dsTrlResultMlsfc = app.lookup("dsTrlResultMlsfc");
    dsTrlResultMlsfc.clearFilter();
    
    var cdId = "TRL_INSP_RESULT_MLSFC_SE_CD";
    var cdValue = psTrlInst;
    dsTrlResultMlsfc.setFilter("CMMNS_CD_ID == '" + cdId + "' && CMMNS_CD_VALUE == '" + cdValue + "'");
    var resultAppId = dsTrlResultMlsfc.getValue(0, "ADDTNG_MNG_VALUE1");
    
    if (dsTrlResultMlsfc.getValue(0, "ADDTNG_MNG_VALUE2") == "etc") {
        resultAppId += "/trlInspResult_etc"; 
    } else {
        resultAppId += "/trlInspResult_" + cdValue;
    }
    
    console.log(resultAppId);

    dsTrlResultMlsfc.clearFilter();
    
    return resultAppId;    
    
}

/*
 * "치료지원 저장" 버튼(btnSaveMdlrt)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveMdlrtClick(e){
    var btnSaveMdlrt = e.control;

    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.FreeForm.isModified(app, "grpMediaaTrpr") && !util.Grid.isModified(app, "grdList"))  {
        util.Msg.alert(app, "변경된 데이터가 없습니다.");
        return false;
    }    

    var dsList = app.lookup("dsList");
    if (dsList.getRowCount() > 0 ) { //인터넷중독대상자
        
        if(ValueUtil.isNull(dsList.getValue(0, "MDLRT_SPRT_YN"))){
            util.Msg.alert(app, "치료지원여부는 필수입니다.");
            return false;
        }
        
        if(dsList.getValue(0, "MDLRT_SPRT_YN") == "Y"){
            var dsList2 = app.lookup("dsList2");
            if(dsList2.getRowCount() == 0){
                util.Msg.alert(app, "치료지원방법은 필수입니다.");
                return false;
            } 
        }
    }

    if (!util.validate(app, "grdList")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSaveMdlrt", function(pbSuccess){
        if(pbSuccess){
            //조회 서브미션 호출
            util.Submit.send(app, "subList2", function(pbSuccess){
                if(pbSuccess) {
                    util.Control.redraw(app, "grpData");
                }
            });
        }
    });
    
}
