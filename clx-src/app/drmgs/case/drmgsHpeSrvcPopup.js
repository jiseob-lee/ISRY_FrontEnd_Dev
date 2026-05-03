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

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    var dmHpeSrvc = app.lookup("dmHpeSrvc");
    var chk = valiChk();
    if(chk){
        var cbg1 = app.lookup("cbg1").value;
        var cbg2 = app.lookup("cbg2").value;
        var cbg3 = app.lookup("cbg3").value;
        var cbg4 = app.lookup("cbg4").value;
        var cbg5 = app.lookup("cbg5").value;
        var cbg6 = app.lookup("cbg6").value;
        var cbg7 = app.lookup("cbg7").value;
        var cbg8 = app.lookup("cbg8").value;
        var cbg9 = app.lookup("cbg9").value;
        var hpeSrvcDifficSeCdNm = cbg1 + "," + cbg2 + "," + cbg3 + "," + cbg4;
        var hpeSrvcDmdSeCdNm = cbg5 + "," + cbg6 + "," + cbg7 + "," + cbg8 + "," + cbg9;
        
        dmHpeSrvc.setValue("HPE_SRVC_DIFFIC_SE_CD_NM", hpeSrvcDifficSeCdNm);
        dmHpeSrvc.setValue("HPE_SRVC_DMD_SE_CD_NM", hpeSrvcDmdSeCdNm);
        
        var rowData = dmHpeSrvc.getDatas();
        console.log("rowData = ", rowData);
        app.close(rowData);
    }
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    util.Submit.send(app, "subOnLoad", function(pbSuccess){
        if(pbSuccess){
            copyDataSet();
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

function copyDataSet(){
    var dsHpeSrvcExmnSclasSeCd = app.lookup("dsHpeSrvcExmnSclasSeCd");
    
    // 어려움
    dsHpeSrvcExmnSclasSeCd.copyToDataSet(app.lookup("ds0101"), "UP_CMMNS_CD_VALUE == '0101'");
    dsHpeSrvcExmnSclasSeCd.copyToDataSet(app.lookup("ds0102"), "UP_CMMNS_CD_VALUE == '0102'");
    dsHpeSrvcExmnSclasSeCd.copyToDataSet(app.lookup("ds0103"), "UP_CMMNS_CD_VALUE == '0103'");
    dsHpeSrvcExmnSclasSeCd.copyToDataSet(app.lookup("ds0104"), "UP_CMMNS_CD_VALUE == '0104'");
    
    // 개인적 목표
    var ds0201 = app.lookup("ds0201");
    var ds0202 = app.lookup("ds0202");
    var ds0203 = app.lookup("ds0203");
    var msg1 = "";
    var msg2 = "";
    var msg3 = "";
    dsHpeSrvcExmnSclasSeCd.copyToDataSet(ds0201, "UP_CMMNS_CD_VALUE == '0201'");
    dsHpeSrvcExmnSclasSeCd.copyToDataSet(ds0202, "UP_CMMNS_CD_VALUE == '0202'");
    dsHpeSrvcExmnSclasSeCd.copyToDataSet(ds0203, "UP_CMMNS_CD_VALUE == '0203'");
    
    for(var i = 1; i <= ds0201.getRowCount(); i++){
        var msg = i + "." + ds0201.getValue(i-1, "CMMNS_CD_VALUE_NM");
        if(i < ds0201.getRowCount()){
            msg = msg + "   ";
        }
        msg1 += msg;
    }
    
    for(var i = 1; i <= ds0202.getRowCount(); i++){
        var msg = i + "." + ds0202.getValue(i-1, "CMMNS_CD_VALUE_NM");
        if(i < ds0202.getRowCount()){
            msg = msg + "   ";
        }
        msg2 += msg;
    }
    
    for(var i = 1; i <= ds0203.getRowCount(); i++){
        var msg = i + "." + ds0203.getValue(i-1, "CMMNS_CD_VALUE_NM");
        if(i < ds0203.getRowCount()){
            msg = msg + "   ";
        }
        msg3 += msg;
    }
    
    dsHpeSrvcExmnSclasSeCd.copyToDataSet(app.lookup("dsFirsta"), "ADDTNG_MNG_VALUE1 == '02'");
    dsHpeSrvcExmnSclasSeCd.copyToDataSet(app.lookup("dsSecond"), "ADDTNG_MNG_VALUE1 == '02'");
    dsHpeSrvcExmnSclasSeCd.copyToDataSet(app.lookup("dsThird"), "ADDTNG_MNG_VALUE1 == '02'");
    
    app.lookup("dsSecond").commit();
    app.lookup("dsThird").commit();
    app.lookup("cmb1").value = "";
    app.lookup("cmb2").value = "";
    app.lookup("cmb3").value = "";
    
    app.lookup("opt4").value = msg1;
    app.lookup("opt5").value = msg2;
    app.lookup("opt6").value = msg3;
    
    // 서비스 수요
    var ds0301 = app.lookup("ds0301");
    var ds0302 = app.lookup("ds0302");
    var ds0303 = app.lookup("ds0303");
    var ds0304 = app.lookup("ds0304");
    var ds0305 = app.lookup("ds0305");
    
    dsHpeSrvcExmnSclasSeCd.copyToDataSet(ds0301, "UP_CMMNS_CD_VALUE == '0301'");
    dsHpeSrvcExmnSclasSeCd.copyToDataSet(ds0302, "UP_CMMNS_CD_VALUE == '0302'");
    dsHpeSrvcExmnSclasSeCd.copyToDataSet(ds0303, "UP_CMMNS_CD_VALUE == '0303'");
    dsHpeSrvcExmnSclasSeCd.copyToDataSet(ds0304, "UP_CMMNS_CD_VALUE == '0304'");
    dsHpeSrvcExmnSclasSeCd.copyToDataSet(ds0305, "UP_CMMNS_CD_VALUE == '0305'");
    
    dataSet();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
    var cmb1 = app.lookup("cmb1");
    var cmb2 = app.lookup("cmb2");
    var cmb3 = app.lookup("cmb3");
    var dsSecond = app.lookup("dsSecond");
    var dsThird = app.lookup("dsThird");
    cmb2.value = "";
    cmb3.value = "";
    if(cmb1.value == ""){
        cmb2.enabled = false;
        cmb3.enabled = false;
    } else {
        cmb2.enabled = true;
        cmb3.enabled = false;
    }
    dsSecond.revert();
    dsThird.revert();
    var cmb2Row = dsSecond.findFirstRow("CMMNS_CD_VALUE == '" + cmb1.value + "'").getIndex();
    dsSecond.deleteRow(cmb2Row);
    var cmb3Row = dsThird.findFirstRow("CMMNS_CD_VALUE == '" + cmb1.value + "'").getIndex();
    dsThird.deleteRow(cmb3Row);
    util.Control.redraw(app, cmb2);
    util.Control.redraw(app, cmb3);
    
    setIpb2();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e){
    var cmb1 = app.lookup("cmb1");
    var cmb2 = app.lookup("cmb2");
    var cmb3 = app.lookup("cmb3");
    var dsThird = app.lookup("dsThird");
    cmb3.value = "";
    if(cmb2.value == ""){
        cmb3.enabled = false;    
    } else {
        cmb3.enabled = true;
    }
    
    dsThird.revert();
    var cmb3Row = dsThird.findFirstRow("CMMNS_CD_VALUE == '" + cmb1.value + "'").getIndex();
    dsThird.deleteRow(cmb3Row);
    cmb3Row = dsThird.findFirstRow("CMMNS_CD_VALUE == '" + cmb2.value + "'").getIndex();
    dsThird.deleteRow(cmb3Row);
    util.Control.redraw(app, cmb3);
    setIpb2();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
    setIpb2();
}

function setIpb2(){
    var cmb1 = app.lookup("cmb1").value;
    var cmb2 = app.lookup("cmb2").value;
    var cmb3 = app.lookup("cmb3").value;
    var ipb2 = app.lookup("ipb2"); 
    if(cmb1 == "020399" || cmb2 == "020399" || cmb3 == "020399" ){
        ipb2.enabled = true;
    } else {
        ipb2.value = "";
        ipb2.enabled = false;
    }
}

function valiChk(){
    var dmHpeSrvc = app.lookup("dmHpeSrvc");
    for(var i = 1; i <= 9; i++){
        var cbgId = "cbg" + i;
        var cbgValue = app.lookup(cbgId).value;
        if(ValueUtil.isNull(cbgValue)){
            var optResultCn = "optResultCn" + i;
            util.Msg.alert(app, app.lookup(optResultCn).value + "을(를) 선택하세요.");
            return false;
        }
    }
    
    for(var i = 1; i <= 3; i++){
        var cmbId = "cmb" + i;
        var cmbValue = app.lookup(cmbId).value;
        if(ValueUtil.isNull(cmbValue)){
            var cmbMsg = "개인적 목표 " + i + "순위를 선택하세요.";
            util.Msg.alert(app, cmbMsg);
            return false;
        }
    }
    
    if(app.lookup("ipb2").enabled){
        if(ValueUtil.isNull(app.lookup("ipb2").value)){
            util.Msg.alert(app, "개인적 목표 기타를 입력하세요.");
            return false;
        }
    }

    for(var i = 3; i <= 7; i++){
        var ipbId = "ipb" + i;
        if(app.lookup(ipbId).enabled){
            var optResultCnSeq = i + 2;
            var optResultCnId = "optResultCn" + optResultCnSeq;
            var optResultCnValue = app.lookup(optResultCnId).value;
            if(ValueUtil.isNull(app.lookup(ipbId).value)){
                util.Msg.alert(app, optResultCnValue + "의 기타내용을 입력하세요.");
                return false;
            }
        }
    }
    return true;
}

/*
 * 체크 박스 그룹에서 selection-change 이벤트 발생 시 호출.
 * 체크박스 그룹의 아이템을 선택하여 변경한 값이 저장된 후에 발생하는 이벤트.
 */
function onCbgSelectionChange(e){
    var cbg = e.control;
    etcSet(cbg.id);
}


function etcSet(cbgId){
    var cbgVal = app.lookup(cbgId).value;
    var ipbSeq = cbgId.replace("cbg", "") - 2;
    var ipbId = "ipb" + ipbSeq;
    if(cbgVal.indexOf("99") > -1){
        app.lookup(ipbId).enabled = true;
    } else {
        app.lookup(ipbId).value  = "";
        app.lookup(ipbId).enabled = false;
    }
    util.Control.redraw(app, "grpCont3");
}

function dataSet(){
    var voInitValue = app.getHostProperty("initValue");
    var dmHpeSrvc = app.lookup("dmHpeSrvc");
    if(voInitValue.HPE_SRVC_RANKON_GOAL_SE_CD != null){
        dmHpeSrvc.setValue("EXMN_YMD", voInitValue.EXMN_YMD);
        dmHpeSrvc.setValue("HPE_SRVC_DIFFIC_SE_CD_NM", voInitValue.HPE_SRVC_DIFFIC_SE_CD_NM);
        dmHpeSrvc.setValue("HPE_SRVC_DIFFIC_ETC_CN", voInitValue.HPE_SRVC_DIFFIC_ETC_CN);
        dmHpeSrvc.setValue("HPE_SRVC_RANKON_GOAL_SE_CD", voInitValue.HPE_SRVC_RANKON_GOAL_SE_CD);
        dmHpeSrvc.setValue("HPE_SRVC_RANKSE_GOAL_SE_CD", voInitValue.HPE_SRVC_RANKSE_GOAL_SE_CD);
        dmHpeSrvc.setValue("HPE_SRVC_RANKTH_GOAL_SE_CD", voInitValue.HPE_SRVC_RANKTH_GOAL_SE_CD);
        dmHpeSrvc.setValue("HPE_SRVC_GOAL_ETC_CN", voInitValue.HPE_SRVC_GOAL_ETC_CN);
        dmHpeSrvc.setValue("HPE_SRVC_DMD_SE_CD_NM", voInitValue.HPE_SRVC_DMD_SE_CD_NM);
        var difficSeCdNm = dmHpeSrvc.getValue("HPE_SRVC_DIFFIC_SE_CD_NM").split(",");
        //app.lookup("cbg1").selectItem(k);        
        for(var i = 0; i < difficSeCdNm.length; i++){
            for(var j = 1; j <= 4; j++){
                var cbgId = "cbg" + j;
                for(var k = 0; k < app.lookup(cbgId).getItemCount(); k++){
                    var cbg = app.lookup(cbgId).getItem(k).value;
                    if(difficSeCdNm[i] == cbg){
                        app.lookup(cbgId).selectItem(k);
                    }
                }
            }
        }
        
        var dmdSeCdNm = dmHpeSrvc.getValue("HPE_SRVC_DMD_SE_CD_NM").split(",");
        for(var i = 0; i < dmdSeCdNm.length; i++){
            for(var j = 5; j <= 9; j++){
                var cbgId = "cbg" + j;
                for(var k = 0; k < app.lookup(cbgId).getItemCount(); k++){
                    var cbg = app.lookup(cbgId).getItem(k).value;
                    if(dmdSeCdNm[i] == cbg){
                        app.lookup(cbgId).selectItem(k);
                    }
                }
            }
        }
        
        dmHpeSrvc.setValue("HPE_SRVC_DMD_ETC_CN1", voInitValue.HPE_SRVC_DMD_ETC_CN1);
        dmHpeSrvc.setValue("HPE_SRVC_DMD_ETC_CN2", voInitValue.HPE_SRVC_DMD_ETC_CN2);
        dmHpeSrvc.setValue("HPE_SRVC_DMD_ETC_CN3", voInitValue.HPE_SRVC_DMD_ETC_CN3);
        dmHpeSrvc.setValue("HPE_SRVC_DMD_ETC_CN4", voInitValue.HPE_SRVC_DMD_ETC_CN4);
        dmHpeSrvc.setValue("HPE_SRVC_DMD_ETC_CN5", voInitValue.HPE_SRVC_DMD_ETC_CN5);
        
        if(dmHpeSrvc.getValue("HPE_SRVC_RANKON_GOAL_SE_CD") != ""){
            app.lookup("cmb2").enabled = true;
            app.lookup("cmb3").enabled = true;
        }
        setIpb2();
    }
    if(voInitValue.MODY_YN != "Y"){
        app.lookup("grpData").readOnly = true;
        app.lookup("btn3").visible = false;
    }
    
    util.Control.redraw(app, "grpData");
//    console.log(dmHpeSrvc.getDatas());
//    console.log(app.lookup("ipb3").value);
//    console.log(app.lookup("ipb4").value);
//    console.log(app.lookup("ipb5").value);
//    console.log(app.lookup("ipb6").value);
//    console.log(app.lookup("ipb7").value);
}