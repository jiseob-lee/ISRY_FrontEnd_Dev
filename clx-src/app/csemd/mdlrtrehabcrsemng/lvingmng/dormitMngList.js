/************************************************
 * @파일명 : workDiaryList.js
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
var user = util.Auth;
var statusType = "READ"; //기본

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();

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
        }
        app.lookup("cmb1").focus();
        app.lookup("grpSearch").redraw();
        app.lookup("grpData").redraw();
    });
}

/**
 * 모든 저장된 생활동 리스트와 중복되는 내용이 있는지 체크
 * @param {any} state
 */
function checkDuplicate(rowCount, rowArr){
    var dsDormitList = app.lookup("dsDormitList");
    var flag = false;
    for(var idx = 0; idx <= rowCount -1; idx++){
        app.lookup("dsDormitAllList").forEachOfUnfilteredRows(function(dataRow){
            if(dataRow.getValue("SRVC_EXCN_BIZ_NO") == dsDormitList.getValue(rowArr[idx], "SRVC_EXCN_BIZ_NO")
              && dataRow.getValue("ALTMNT_GROUP_SCLAS_SE_CD") == dsDormitList.getValue(rowArr[idx], "ALTMNT_GROUP_SCLAS_SE_CD")){
                flag = true;
                return;
            }
        });
    }
    if(flag){
        return flag;
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    app.lookup("cmb1").focus();
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            onComBtnSearch1Clear(e);
            
            app.lookup("grd1").enabled = true;
            app.lookup("cmb5").enabled = true;
            
            console.log("fewfe : " + userInfo["GROUP_AUTHRT_SE_CD"])
            
            if (userInfo["GROUP_AUTHRT_SE_CD"] == "310" || userInfo["GROUP_AUTHRT_SE_CD"] == "320"
                || userInfo["GROUP_AUTHRT_SE_CD"] == "330") {
                app.lookup("btn4").visible = true;
            }
        }
    });
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e) {
    var btn3 = e.control;
    var dsDormitList = app.lookup("dsDormitList");
    var index = dsDormitList.getRowStatedIndices(cpr.data.tabledata.RowState.INSERTED);
    for (var i = 0; i < index.length; i++) {
        if (!dsDormitList.getValue(index[i], "SRVC_EXCN_BIZ_NO")) {
            util.Msg.alert(app, "WRN-M001", "과정");
            app.lookup("grd1").focusCell(index[i], "SRVC_EXCN_BIZ_NO");
            return false;
        }
        if (!dsDormitList.getValue(index[i], "ALTMNT_GROUP_SCLAS_SE_CD")) {
            util.Msg.alert(app, "WRN-M001", "생활동");
            app.lookup("grd1").focusCell(index[i], "ALTMNT_GROUP_SCLAS_SE_CD");
            return false;
        }
        dsDormitList.setValue(index[i], "INST_NO", app.lookup("cmb4").value);
    }
    util.Msg.confirm(app, "CRM-M001", null, function() {
        for (var i = 0; i < dsDormitList.getRowCount() - 1; i++) {
            for (var j = i + 1; j < dsDormitList.getRowCount(); j++) {
                if (dsDormitList.getValue(i, "SRVC_EXCN_BIZ_NO") == dsDormitList.getValue(j, "SRVC_EXCN_BIZ_NO") &&
                    dsDormitList.getValue(i, "ALTMNT_GROUP_SCLAS_SE_CD") == dsDormitList.getValue(j, "ALTMNT_GROUP_SCLAS_SE_CD")) {
                    util.Msg.alert(app, i + 1 + " 번째 행의 데이터와 " + Number(j + 1) + "번째 행의 데이터가 중복됩니다.");
                    return false;
                }
            }
        }
        util.Submit.send(app, "subCheck", function(pbSuccess) {
            if (pbSuccess) {
                var flag1 = false;
                var flag2 = false;
                //입력시
                flag1 = checkDuplicate(dsDormitList.getRowCountByState(cpr.data.tabledata.RowState.INSERTED)[2], dsDormitList.getRowIndicesByState(cpr.data.tabledata.RowState.INSERTED)[2]);
                if(flag1 == true){
                    util.Msg.alert(app, "추가한 생활동 중 이미 등록되어 있는 생활동이 있습니다.");
                    return false;
                }
                //수정시
                flag2 = checkDuplicate(dsDormitList.getRowCountByState(cpr.data.tabledata.RowState.INSERTED)[4], dsDormitList.getRowIndicesByState(cpr.data.tabledata.RowState.UPDATED)[4]);
                if(flag2 == true){
                    util.Msg.alert(app, "수정한 생활동 중 이미 등록되어 있는 생활동이 있습니다.");
                    return false;
                }
                util.Submit.send(app, "subSave", function(pbSuccess) {
                    if (pbSuccess) {
                        statusType = "READ";
                        doList("save");
                        app.lookup("btn4").visible = true;
                        app.lookup("btn3").visible = false;
                        app.lookup("btn6").visible = false;
                        app.lookup("grpData").readOnly = true;
                        app.lookup("dsEnfsn").clearFilter();
                        app.lookup("grp15").visible = true;
                        app.lookup("cmb1").readOnly = false;
                        app.lookup("cmb4").readOnly = false;
                    }
                });
            }
        });
    });
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd1CellClick(e) {
    var grd1 = e.control;
    if (statusType == "READ") {
        app.lookup("dmSearch2").build(grd1.getSelectedRow().getRowData());
        util.Submit.send(app, "subSecondList", function() {});
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e) {
    if (!util.validate(app, "grpSearch")) return false;
    if(statusType == "UPDATE"){
        util.Control.dispatchEvent(app, "btn6", "click");
        return;
    }
    doList();
}

/*
 * "수정" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e) {
    var btn4 = e.control;
    
    statusType = "UPDATE";
    app.lookup("grpData").readOnly = false;
    app.lookup("btn4").visible = false;
    app.lookup("btn3").visible = true;
    app.lookup("btn6").visible = true;
    app.lookup("cmb1").readOnly = true;
    app.lookup("cmb4").readOnly = true;
    app.lookup("dsEnfsn").setFilter("OGDP_INST_NO == " + app.lookup("cmb4").value);
    app.lookup("dsDormitNowStrdcList").clear();
    app.lookup("comGridTitle2").rowCount = 0;
    app.lookup("grp15").visible = false;    
}

/*
 * "취소" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e) {
    var btn6 = e.control;
    util.Msg.confirm(app, "수정을 취소하시겠습니까?", null, function() {
        statusType = "READ";
        app.lookup("grd1").revertData();
        app.lookup("cmb1").focus();
//        doList();
        app.lookup("grpData").readOnly = true;
        app.lookup("btn4").visible = true;
        app.lookup("btn3").visible = false;
        app.lookup("btn6").visible = false;
        app.lookup("cmb1").readOnly = false;
        app.lookup("cmb4").readOnly = false;
        app.lookup("grp15").visible = true;
        
        app.lookup("grpSearch").redraw();
        app.lookup("grpData").redraw();
    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e) {
    if (app.lookup("cmb2").getItemCount() == 2)
        app.lookup("cmb2").selectItem(1);
    else
        app.lookup("cmb2").selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange2(e) {
    if (app.lookup("cmb3").getItemCount() == 2)
        app.lookup("cmb3").selectItem(1);
    else
        app.lookup("cmb3").selectItem(0);
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e) {
    util.DataMap.reset(app, "dmSearch");
    
    var cmbBizYr = app.lookup("cmb1");
    if (!ValueUtil.isNull(cmbBizYr.getItemByValue(moment().year())))
        cmbBizYr.selectItemByValue(moment().year());
    else if (cmbBizYr.getItemCount() == 2)
        app.lookup("cmb2").selectItem(1);
    else
        app.lookup("cmb2").selectItem(0);
    
    if (app.lookup("cmb4").getItemCount() == 2)
        app.lookup("cmb4").selectItem(1);
    else
        app.lookup("cmb4").selectItem(0);
        
    if (app.lookup("cmb2").getItemCount() == 2)
        app.lookup("cmb2").selectItem(1);
    else
        app.lookup("cmb2").selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange2(e){
    if (app.lookup("cmb2").getItemCount() == 2)
        app.lookup("cmb2").selectItem(1);
    else
        app.lookup("cmb2").selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange2(e){
    var cmb5 = e.control;
    app.lookup("cmb6").selectItem(0);
}

/*
 * 사용자 정의 컨트롤에서 beforeInsert 이벤트 발생 시 호출.
 * 신규버튼 클릭전 호출 이벤트(신규 행 추가전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid1BeforeInsert(e){
    var comBtnGrid1 = e.control;
    
    if (userInfo["REG_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "등록 권한이 없습니다.");
        e.preventDefault();;
    }
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid1BeforeDelete(e){
    var comBtnGrid1 = e.control;
    
    if (userInfo["DEL_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "삭제 권한이 없습니다.");
        e.preventDefault();;
    }
}
