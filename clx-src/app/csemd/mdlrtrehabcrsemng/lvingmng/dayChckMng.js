/************************************************
 * @파일명 : dayChckMng.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 9. 14. 오전 10:24:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var untTaskwk = null;
var isSave = false;
var user = util.Auth;
var originWrtYmd = ""; //수정시 선택한날짜에 등록된 점검표가 있는 것을 구분하기 위한 변수. 처음 넘어온 변수값을 담는다.
var psTypeStatus = ''; //등록/수정/조회 구분하기 위한 변수
var createYn = false; // 등록 후 수정시 origin 데이터가 넘어가지 않는 문제 발생 시 강제 세팅해주기 위한 변수
var updateAuth = false;

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            app.lookup("dti1").value = app.lookup("dsDayChckList").getValue(0, "WRT_YMD");
            app.lookup("cmb1").focus();
            app.lookup("grpData").redraw();
            app.lookup("grpSearch").redraw();
        }
    });
}

/**
 * 데이터 저장
 */
function doSave(status){
    if(psTypeStatus == "UPDATE"){
        // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
        if (app.lookup("dsFcltyChckList").getRowStatedCount(cpr.data.tabledata.RowState.UPDATED) == 0
        && app.lookup("dsFireChckList").getRowStatedCount(cpr.data.tabledata.RowState.UPDATED) == 0
        && app.lookup("dsSnitatMngList").getRowStatedCount(cpr.data.tabledata.RowState.UPDATED) == 0
        && app.lookup("dsDayChckList").getRowStatedCount(cpr.data.tabledata.RowState.UPDATED) == 0) {
            util.Msg.alert(app, "INF-M006", null, null, null);
            return false;
        }else{
//            console.log("fwefwe : " + originWrtYmd);
//            console.log("fwefwe : " + app.lookup("dti1").value);
//            console.log("fwefwe : " + app.lookup("dsDayChckList").getValue(0, "WRT_YMD"));
            
            app.lookup("dsDayChckList").copyToDataSet(app.lookup("dsDayChckListForCheck"));
            util.Submit.send(app, "subCheckExist", function(pbSuccess) {
                if (pbSuccess) {
                    if(app.lookup("dsDayChckList").getRowCount() > 0 && originWrtYmd != app.lookup("dsDayChckList").getValue(0, "WRT_YMD")){
                        util.Msg.alert(app, "해당날짜에 이미 저장된 일일점검표가 있습니다.");
                        return false;
                    }else{
                        app.lookup("dsDayChckListForCheck").copyToDataSet(app.lookup("dsDayChckList"));
                        app.lookup("dsDayChckListForCheck").clear();
//                        if(createYn){
//                            app.lookup("subSave").addParameter("createYn", originWrtYmd);
//                        }else{
//                            app.lookup("dsDayChckList").setValue(0, "WRT_YMD", originWrtYmd);
//                        }
                        app.lookup("dsDayChckList").setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
                        app.lookup("dsDayChckList").setValue(0, "WRT_YMD", app.lookup("dti1").value);
                        app.lookup("dsFcltyChckList").setRowStateAll(cpr.data.tabledata.RowState.UPDATED);
                        app.lookup("dsFireChckList").setRowStateAll(cpr.data.tabledata.RowState.UPDATED);
                        app.lookup("dsSnitatMngList").setRowStateAll(cpr.data.tabledata.RowState.UPDATED);
                        app.lookup("dsDayChckList").setRowStateAll(cpr.data.tabledata.RowState.UPDATED);
                        
                        // 저장 서브미션 호출
                        util.Submit.send(app, "subSave", function(pbSuccess){
                            if(pbSuccess){
                                isSave = true;
                                psTypeStatus = "READ";
                                app.lookup("dmDtlParam").setValue("WRT_YMD", app.lookup("dti1").value);
                                doList(status);
                                setDtlCrud("READ");
                                originWrtYmd = app.lookup("dti1").value;
                            }
                        });
                    }
                }
            });
        }
    }
    if(psTypeStatus == "CREATE"){
        
        var dsDayChckList = app.lookup("dsDayChckList");
        app.lookup("dmDtlParam").setValue("BIZ_YR", app.lookup("cmb1").value);
        app.lookup("dmDtlParam").setValue("INST_NO", app.lookup("cmb5").value);
        app.lookup("dmDtlParam").setValue("SRVC_EXCN_BIZ_NO", app.lookup("cmb2").value);
        app.lookup("dmDtlParam").setValue("ALTMNT_GROUP_SCLAS_SE_CD", app.lookup("cmb3").value);
        app.lookup("dmDtlParam").setValue("WRT_YMD", app.lookup("dti1").value);
        //DB에 일지가 이미 등록되었는지 확인
        util.Submit.send(app, "subCheckExist", function(pbSuccess) {
            if (pbSuccess) {
                if(dsDayChckList.getRowCount() > 0){
                    util.Msg.alert(app, "해당날짜에 이미 저장된 일일점검표가 있습니다.");
                }else{
                    var cmb2Value = app.lookup("cmb2").value;
                    var cmb3Value = app.lookup("cmb3").value;
                    var cmb4Value = app.lookup("cmb4").value;
                    var cmb6Value = app.lookup("cmb6").value;
                    
                    dsDayChckList.insertRow(0);
                    dsDayChckList.setValue(0, "SRVC_EXCN_BIZ_NO", cmb2Value);
                    dsDayChckList.setValue(0, "ALTMNT_GROUP_SCLAS_SE_CD", cmb3Value);
                    dsDayChckList.setValue(0, "NIGHT_PIC_NO1", cmb4Value);
                    dsDayChckList.setValue(0, "NIGHT_PIC_NO2", cmb6Value);
                    dsDayChckList.setValue(0, "WRT_YMD", app.lookup("dti1").value);
                    
                    app.lookup("dsFcltyChckList").setRowStateAll(cpr.data.tabledata.RowState.INSERTED);
                    app.lookup("dsFireChckList").setRowStateAll(cpr.data.tabledata.RowState.INSERTED);
                    app.lookup("dsSnitatMngList").setRowStateAll(cpr.data.tabledata.RowState.INSERTED);
                    
                    originWrtYmd = app.lookup("dsDayChckList").getValue(0, "WRT_YMD");
                    
                    // 저장 서브미션 호출
                    util.Submit.send(app, "subSave", function(pbSuccess){
                        if(pbSuccess){
                            doList(status);
                            isSave = true;
                            psTypeStatus = "READ";
                            createYn = true;
                            setDtlCrud("READ");
                        }
                    });
                }
            }
        });
    }
}

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    var dsDayCheckList = app.lookup("dsDayChckList");
    var dsFcltyChckList = app.lookup("dsFcltyChckList");
    var dsFireChckList = app.lookup("dsFireChckList");
    var dsSnitatMngList = app.lookup("dsSnitatMngList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    // 전달받은 데이터맵 빌드
    voDmDtlParam.build(poData);
    app.lookup("dmDtlParamOrigin").build(poData);
    originWrtYmd = voDmDtlParam.getValue("WRT_YMD");
    
    //등록 시
    if (psType == "CREATE") {
        psTypeStatus = "CREATE";
//        voDmDtlParam.clear();
        app.lookup("dti1").value = moment().format('YYYYMMDD');
        
        dsDayCheckList.clear();
        dsFcltyChckList.clear();
        dsFireChckList.clear();
        dsSnitatMngList.clear();
        
        util.Submit.send(app, "subOnload", function(pbSuccess) {
            setInitSelect(poData);
            
            util.Submit.send(app, "subList", function(pbSuccess){
                app.lookup("grpData").redraw();
                app.lookup("grpSearch").redraw();
                //작성일자 셋팅
                voDmDtlParam.setValue("WRT_YMD", app.lookup("dti1").value);
            });
        });
        setDtlCrud(psType);
        
    } else if (psType == "READ") {
        psTypeStatus = "READ";
        createYn = false;
        util.Submit.send(app, "subOnload", function(pbSuccess) {
            doList();
            setDtlCrud(psType);
        });
    }
}
exports.setDtlData = setDtlData;


/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType, nightYnArr) {
    
    var voHostApp = app.getHostAppInstance();
    
    if (psType == "READ") {
        util.Control.setVisible(app, false, ["btn3", "btn6"]);
        util.Control.setVisible(app, true, ["btn4", "btn7", "grp1"]);
        util.Control.setEnable(app, false, ["grpSearch"]);
        util.Control.setReadOnly(app, true, ["grpData"]);
        util.Control.setEnable(app, false, ["grp2"]);
        
        var flag = false;
        app.lookup("dsPic").forEachOfUnfilteredRows(function(dataRow){
            if((dataRow.getValue("TKCG_RELM_SE_CD") == '07' || dataRow.getValue("TKCG_RELM_SE_CD") == '08')
                && dataRow.getValue("SRVC_EXCN_BIZ_NO") == app.lookup("dmDtlParam").getValue("SRVC_EXCN_BIZ_NO")
                && dataRow.getValue("ALTMNT_GROUP_SCLAS_SE_CD") == app.lookup("dmDtlParam").getValue("ALTMNT_GROUP_SCLAS_SE_CD")){
                flag = true;
            }
            if(flag == true){
                return;
            }
        });
        
        if(flag){
            app.lookup("btn4").visible = true;
        }else{
            app.lookup("btn4").visible = false;
        }
        
    } else if(psType == "UPDATE"){
        util.Control.setEnable(app, true, ["grpSearch"]);
        util.Control.setReadOnly(app, false, ["grpData"]);
        util.Control.setVisible(app, true, ["btn3", "btn6", "grp1"]);
        util.Control.setVisible(app, false, ["btn4", "btn7"]);
        util.Control.setEnable(app, false, ["grp2"]);
        
        //야간 A있을땐 B에 로그인한 담당자 세팅, 야간 B있을땐 A에 로그인한 담당자 세팅
        if((app.lookup("cmb4"). value == null || app.lookup("cmb4"). value == '')
            && nightYnArr[0] == true){
            app.lookup("cmb4").selectItemByValue(user.getUserInfo(app, "ENFSN_NO"));
        }else if((app.lookup("cmb6"). value == null || app.lookup("cmb6"). value == '')
            && nightYnArr[1] == true){
            app.lookup("cmb6").selectItemByValue(user.getUserInfo(app, "ENFSN_NO"));
        }
        
    } else if (psType == "CREATE") {
        util.Control.setEnable(app, true, ["grpSearch"]);
        util.Control.setReadOnly(app, false, ["grpData"]);
        util.Control.setEnable(app, true, ["grp2"]);
        
        util.Control.setVisible(app, true, ["btn3"]);
        util.Control.setVisible(app, false, ["btn4", "btn6"]);
        
    } 
    util.Control.redraw(app, "grpData");
    app.lookup("grpSearch").redraw();
}

function clearData(){
    untTaskwk = null;
    originWrtYmd = ""; //수정시 선택한날짜에 등록된 점검표가 있는 것을 구분하기 위한 변수. 처음 넘어온 변수값을 담는다.
    psTypeStatus = ''; //등록/수정/조회 구분하기 위한 변수
    createYn = false; // 등록 후 수정시 origin 데이터가 넘어가지 않는 문제 발생 시 강제 세팅해주기 위한 변수
    
    app.lookup("dsDayChckList").clear();
    app.lookup("dsFcltyChckList").clear();
    app.lookup("dsFireChckList").clear();
    app.lookup("dsSnitatMngList").clear();
    app.lookup("dsBizYr").clear();
    app.lookup("dsSrvcExcnBizCmb").clear();
    app.lookup("dsPic").clear();
    app.lookup("dsInstCmb").clear();
    app.lookup("dsPeriodMedcinTakng").clear();
    app.lookup("dsTakngEra").clear();
    app.lookup("dsTpriChckResultCd").clear();
    app.lookup("dsScdChckResultCd").clear();
    app.lookup("dsDayChckListForCheck").clear();
    app.lookup("dsDormitForSearch").clear();
    app.lookup("dmDtlParam").clear();
    app.lookup("dmDtlParamOrigin").clear();
    
    app.lookup("dsSrvcExcnBizCmb").clearFilter();
    app.lookup("dsAltmntGroupSclasSeCd").clearFilter();
    
    app.lookup("cmb2").selectItem(0);
    app.lookup("cmb3").selectItem(0);
    
}

function checkNightPic(){
    var tkcgArr = [];
    app.lookup("dmDtlParam").setValue("SRVC_EXCN_BIZ_NO", app.lookup("cmb2").value);
    app.lookup("dmDtlParam").setValue("ALTMNT_GROUP_SCLAS_SE_CD", app.lookup("cmb3").value);
    
    var nightA = false;
    var nightB = false;
    
    var nightYnArr = [];
    
    if(app.lookup("cmb2").value == '' || app.lookup("cmb3").value == ''){
        return false;
    }

    app.lookup("dsPic").forEachOfUnfilteredRows(function(dataRow){
        if((dataRow.getValue("TKCG_RELM_SE_CD") == '07' || dataRow.getValue("TKCG_RELM_SE_CD") == '08')
            && dataRow.getValue("SRVC_EXCN_BIZ_NO") == app.lookup("dmDtlParam").getValue("SRVC_EXCN_BIZ_NO")
            && dataRow.getValue("ALTMNT_GROUP_SCLAS_SE_CD") == app.lookup("dmDtlParam").getValue("ALTMNT_GROUP_SCLAS_SE_CD")
            && dataRow.getValue("PIC_NO") == user.getUserInfo(app,"ENFSN_NO")){
            tkcgArr.push(dataRow.getValue("TKCG_RELM_SE_CD"));
        }
    });
    
    if(tkcgArr.includes("07") && tkcgArr.includes("08")){
        nightA = true;
        nightB = true;
        app.lookup("rdb2").readOnly = false;
        app.lookup("rdb3").readOnly = false;
        app.lookup("rdb11").readOnly = false;
        app.lookup("rdb12").readOnly = false;
        app.lookup("rdb13").readOnly = false;
        app.lookup("rdb14").readOnly = false;
        app.lookup("cmb4").selectItemByValue(user.getUserInfo(app, "ENFSN_NO"));
        app.lookup("cmb6").selectItemByValue(user.getUserInfo(app, "ENFSN_NO"));
    }
    else if(tkcgArr.includes("07")){    //야간A담당자에 속할경우
        if(psTypeStatus == 'CREATE'){
            app.lookup("dsFcltyChckList").forEachOfUnfilteredRows(function(dataRow){
                dataRow.setValue("SCD_CHCK_RESULT_SE_CD", '');
            });
            app.lookup("dsFireChckList").forEachOfUnfilteredRows(function(dataRow){
                dataRow.setValue("SCD_CHCK_RESULT_SE_CD", '');
            });
            app.lookup("dsSnitatMngList").forEachOfUnfilteredRows(function(dataRow){
                dataRow.setValue("SCD_CHCK_RESULT_SE_CD", '');
            });
        }else{
            if(app.lookup("dsDayChckList").getValue(0, "NIGHT_PIC_NO2") == "" 
                || app.lookup("dsDayChckList").getValue(0, "NIGHT_PIC_NO2") == null){
                app.lookup("cmb6").selectItemByValue("");
            }
        }
        nightA = true;
        nightB = false;
        app.lookup("rdb3").readOnly = true;
        app.lookup("rdb12").readOnly = true;
        app.lookup("rdb14").readOnly = true;
        app.lookup("rdb2").readOnly = false;
        app.lookup("rdb11").readOnly = false;
        app.lookup("rdb13").readOnly = false;
        
    }else if(tkcgArr.includes("08")){    //야간B담당자에 속할경우
        if(psTypeStatus == 'CREATE'){
            app.lookup("dsFcltyChckList").forEachOfUnfilteredRows(function(dataRow){
                dataRow.setValue("TPRI_CHCK_RESULT_SE_CD", '');
            });
            app.lookup("dsFireChckList").forEachOfUnfilteredRows(function(dataRow){
                dataRow.setValue("TPRI_CHCK_RESULT_SE_CD", '');
            });
            app.lookup("dsSnitatMngList").forEachOfUnfilteredRows(function(dataRow){
                dataRow.setValue("TPRI_CHCK_RESULT_SE_CD", '');
            });
        }else{
            if(app.lookup("dsDayChckList").getValue(0, "NIGHT_PIC_NO1") == "" 
                || app.lookup("dsDayChckList").getValue(0, "NIGHT_PIC_NO1") == null){
                app.lookup("cmb4").selectItemByValue("");
            }
        }
        nightA = false;
        nightB = true;
        app.lookup("rdb2").readOnly = true;
        app.lookup("rdb11").readOnly = true;
        app.lookup("rdb13").readOnly = true;
        app.lookup("rdb3").readOnly = false;
        app.lookup("rdb12").readOnly = false;
        app.lookup("rdb14").readOnly = false;
    }else{
        util.Msg.alert(app, "야간 담당자로 지정된 과정, 생활동에 대한 점검표만 작성할 수 있습니다.");
        util.Control.setValue(app, "cmb3", '', false);
        app.lookup("cmb2").selectItemByValue("", false);
        app.lookup("cmb3").selectItemByValue("", false);
        app.lookup("dsFcltyChckList").forEachOfUnfilteredRows(function(dataRow){
            dataRow.setValue("TPRI_CHCK_RESULT_SE_CD", '');
            dataRow.setValue("SCD_CHCK_RESULT_SE_CD", '');
        });
        app.lookup("dsFireChckList").forEachOfUnfilteredRows(function(dataRow){
            dataRow.setValue("TPRI_CHCK_RESULT_SE_CD", '');
            dataRow.setValue("SCD_CHCK_RESULT_SE_CD", '');
        });
        app.lookup("dsSnitatMngList").forEachOfUnfilteredRows(function(dataRow){
            dataRow.setValue("TPRI_CHCK_RESULT_SE_CD", '');
            dataRow.setValue("SCD_CHCK_RESULT_SE_CD", '');
        });
        
        nightA = false;
        nightB = false;
        app.lookup("rdb2").readOnly = true;
        app.lookup("rdb3").readOnly = true;
        app.lookup("rdb11").readOnly = true;
        app.lookup("rdb12").readOnly = true;
        app.lookup("rdb13").readOnly = true;
        app.lookup("rdb14").readOnly = true;
    }
    nightYnArr.push(nightA);
    nightYnArr.push(nightB);
    
    return nightYnArr;
}

//****************************************************************************
/**
  * 생활동관리에 등록안된 과정 필터
  */
 function setSrvcExcnBizFilter() {
     
     var srvcExcnFilter = '';
     
     app.lookup("dsPic").forEachOfUnfilteredRows(function(dataRow) {
         if (srvcExcnFilter)
             srvcExcnFilter = srvcExcnFilter + " || ";
         srvcExcnFilter = srvcExcnFilter + "SRVC_EXCN_BIZ_NO == '" + dataRow.getValue("SRVC_EXCN_BIZ_NO") + "'";
     });
     app.lookup("dsSrvcExcnBizCmb").setFilter(srvcExcnFilter);
     
     setAltmntGroupFilter();
 }
 
 /**
  * 생활동관리에 등록안된 생활동 필터
  */
 function setAltmntGroupFilter() {
     
     var altmntGroupFilter = '';
     
     app.lookup("dsPic").forEachOfUnfilteredRows(function(dataRow) {
         if (dataRow.getValue("SRVC_EXCN_BIZ_NO") == app.lookup("cmb2").value || ValueUtil.isNull(app.lookup("cmb2").value)) {
             if (altmntGroupFilter)
                 altmntGroupFilter = altmntGroupFilter + " || ";
             altmntGroupFilter = altmntGroupFilter + "CMMNS_CD_VALUE == '" + dataRow.getValue("ALTMNT_GROUP_SCLAS_SE_CD") + "'";
         }
     });
//     console.log(altmntGroupFilter);
     if (altmntGroupFilter)
         app.lookup("dsAltmntGroupSclasSeCd").setFilter(altmntGroupFilter);
     
//     console.log(app.lookup("dsAltmntGroupSclasSeCd").getFilter());
     app.lookup("grpSearch").redraw();
 }
 
 
 /**
  * 등록시 콤보박스 초기설정
  */
 function setInitSelect(poData) {
     
     var cmbBizYr = app.lookup("cmb1");
     var cmbInst = app.lookup("cmb5");
     var cmbSrvcExcnBiz = app.lookup("cmb2");
     var cmbAltmntGroup = app.lookup("cmb3");
     
     setSrvcExcnBizFilter();
     
     if(!ValueUtil.isNull(poData["BIZ_YR"]))
        cmbBizYr.selectItemByValue(poData["BIZ_YR"]);
     else if (cmbBizYr.getItemByValue(moment().year())) 
        cmbBizYr.selectItemByValue(moment().year());
     else{
         cmbBizYr.selectItem(0);
     }
        
     if(!ValueUtil.isNull(poData["INST_NO"]))
        cmbInst.selectItemByValue(poData["INST_NO"]);
     else if (cmbInst.getItemCount() == 2)
        cmbInst.selectItem(1);
     else{
         cmbInst.selectItem(0);
     }
     
     if(!ValueUtil.isNull(poData["SRVC_EXCN_BIZ_NO"]) && !ValueUtil.isNull(cmbSrvcExcnBiz.getItemByValue(poData["SRVC_EXCN_BIZ_NO"])))
        cmbSrvcExcnBiz.selectItemByValue(poData["SRVC_EXCN_BIZ_NO"]);
     else if (cmbSrvcExcnBiz.getItemCount() == 2)
        cmbSrvcExcnBiz.selectItem(1);
     else
        cmbSrvcExcnBiz.selectItem(0);
        
     if(!ValueUtil.isNull(poData["ALTMNT_GROUP_SCLAS_SE_CD"])&& !ValueUtil.isNull(cmbAltmntGroup.getItemByValue(poData["ALTMNT_GROUP_SCLAS_SE_CD"])))
        cmbAltmntGroup.selectItemByValue(poData["ALTMNT_GROUP_SCLAS_SE_CD"]);
     else if (cmbAltmntGroup.getItemCount() == 2) 
        cmbAltmntGroup.selectItem(1);
     else
        cmbAltmntGroup.selectItem(0);
     
     app.lookup("dti1").value = moment().format('YYYYMMDD');
     
     app.lookup("grpSearch").redraw();
 }

function createCmbEvent(){
    if(psTypeStatus == "CREATE"){
        var flag1 = false;
        var flag2 = false;
        app.lookup("dsPic").forEachOfUnfilteredRows(function(dataRow){
            if(dataRow.getValue("TKCG_RELM_SE_CD") == '07'
                && dataRow.getValue("SRVC_EXCN_BIZ_NO") == app.lookup("cmb2").value
                && dataRow.getValue("ALTMNT_GROUP_SCLAS_SE_CD") == app.lookup("cmb3").value){
//                flag1 = true;
                app.lookup("cmb4").selectItemByValue(dataRow.getValue("PIC_NO"));
            }
            if(dataRow.getValue("TKCG_RELM_SE_CD") == '08'
                && dataRow.getValue("SRVC_EXCN_BIZ_NO") == app.lookup("cmb2").value
                && dataRow.getValue("ALTMNT_GROUP_SCLAS_SE_CD") == app.lookup("cmb3").value){
//                flag2 = true;
                app.lookup("cmb6").selectItemByValue(dataRow.getValue("PIC_NO"));
            }
        });
//        flag1 ? app.lookup("cmb4").selectItemByValue(user.getUserInfo(app, "ENFSN_NO")) : app.lookup("cmb4").selectItemByValue("");
//        flag2 ? app.lookup("cmb6").selectItemByValue(user.getUserInfo(app, "ENFSN_NO")) : app.lookup("cmb6").selectItemByValue("");
    }
}


//***********************************************


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    if(!util.validate(app, "grpSearch")) return false;
    
    var saveFlag = false;
    app.lookup("dsPic").forEachOfUnfilteredRows(function(dataRow){
    	if(dataRow.getValue("SRVC_EXCN_BIZ_NO") == app.lookup("cmb2").value 
    	   && dataRow.getValue("ALTMNT_GROUP_SCLAS_SE_CD") == app.lookup("cmb3").value
    	   && (dataRow.getValue("TKCG_RELM_SE_CD") == '07' || dataRow.getValue("TKCG_RELM_SE_CD") == '08')){
    	   saveFlag = true;
    	   return;
    	}
    });
    
    if(saveFlag == false){
        util.Msg.alert(app, "야간 담당자로 지정된 과정, 생활동에 대한 점검표만 작성할 수 있습니다.");
        return false;
    }
    
    util.Msg.confirm(app, "CRM-M001", null, function(){
        doSave("save");
    });
    
}

/*
 * "수정" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var btn4 = e.control;
    var nightYnArr = checkNightPic();
    if(nightYnArr[0] == false && nightYnArr[1] == false){
        util.Control.dispatchEvent(app, "btn6", "click");
        return false;
    }
    psTypeStatus = "UPDATE";
    setDtlCrud("UPDATE", nightYnArr);
}

/*
 * "취소" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
    var btn6 = e.control;
    psTypeStatus = "READ";
    setDtlCrud("READ");
    doList();
}

/*
 * "목록" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e){
    var btn7 = e.control;
    clearData();
    var hostApp = app.getHostAppInstance();
    if(hostApp.hasAppMethod("selectMdiItem")){
        hostApp.callAppMethod("selectMdiItem", 1, isSave);
        isSave=false;
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
    var cmb3 = e.control;
    checkNightPic();
    createCmbEvent();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange2(e){
    var cmb2 = e.control;
//    if (app.lookup("cmb3").getItemCount() == 2)
//        app.lookup("cmb3").selectItem(1);
//    else
//        app.lookup("cmb3").selectItem(0);
    
    createCmbEvent();
    checkNightPic();
    
}
