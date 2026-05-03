/************************************************
 * OrganizationManage.js
 * Created at 2022. 10. 24. 오후 13:10:00.
 *
 * @author Choi.Doo.Il
 * []
 ************************************************/
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무
//=================================================================================
// [Function]
//================================================================================= 

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
   // 버튼권한 처리
   //util.Auth.setBtnUseAuth(app, ["btn3"]);
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    var initValue = app.getHostProperty("initValue");

    var dmListParam = app.lookup("dmListParam");

    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {

            var cmb2 = app.lookup("cmb2");

            if (initValue != null && undefined != initValue["LINK_UNT_TASKWK_SE_CD"] && null != initValue["LINK_UNT_TASKWK_SE_CD"]) {
                cmb2.value = initValue["LINK_UNT_TASKWK_SE_CD"];
                cmb2.readOnly = false;
            } else {
                cmb2.value = "";
                cmb2.readOnly = false;
            }
        }
    });
    
    util.Submit.send(app, "subOn2", function(pbSuccess) {
        if (pbSuccess) {
        }
    });
}


/*
 * "신규" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;

    var dsOrganization = app.lookup("dsOrganization");

    var rowCount = dsOrganization.getRowCount();

    var grd1 = app.lookup("grdList");

    var rowIndex = grd1.getSelectedRowIndex();

    util.Submit.send(app, "subMaxInstCd", function(pbSuccess) {
        if (pbSuccess) {

            var dmMaxInstCd = app.lookup("dmMaxInstCd");
            var orgCode = dmMaxInstCd.getValue("MAX_INST_CD");

            util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationDetailManage1_2", "기관 상세 정보 설정", 940, 760, function(e) {

                var dialog = e.control;
                util.Submit.send(app, "subOrganization", function(){});

                setListOrder();   

            }, {"orgCode" : orgCode});
        }
    });
}

function setListOrder() {
    
    var dsOrganization = app.lookup("dsOrganization");
    var rowCount = dsOrganization.getRowCount();
    
    for (var i=0; i < rowCount; i++) {
        dsOrganization.setValue(i, "SRTNG_SQNCE", i + 1);
    }
    dsOrganization.commit();
}


/*
 * "저장" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn10 = e.control;

    util.Submit.send(app, "subSaveOrganization", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.", null, function(){
             util.Submit.send(app, "subOrganization", function(){});
            });
        }
    });
}


/*
 * "삭제" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn7 = e.control;
    var dsOrganization = app.lookup("dsOrganization");
    var grd1 = app.lookup("grdList");
    var rowIndex = grd1.getSelectedRowIndex();
    dsOrganization.deleteRow(rowIndex);
    dsOrganization.commit();

    setListOrder();
}


/*
 * "위로" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn8 = e.control;

    var dsOrganization = app.lookup("dsOrganization");
    var grd1 = app.lookup("grdList");
    var rowIndex = grd1.getSelectedRowIndex();
    var row = dsOrganization.getRow(rowIndex);

    var newRowData = row.getRowData();

    
    // 3번째 행 앞에 데이터가 포함한 신규 Row를 추가합니다.
    dsOrganization.insertRowData(rowIndex - 1, false, newRowData);
    dsOrganization.deleteRow(rowIndex + 1);
    dsOrganization.commit();

    grd1.selectRows([rowIndex - 1]);
    
    setListOrder();
}


/*
 * "아래로" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn9 = e.control;

    var dsOrganization = app.lookup("dsOrganization");
    var grd1 = app.lookup("grdList");
    var rowIndex = grd1.getSelectedRowIndex();
    var row = dsOrganization.getRow(rowIndex);

    var newRowData = row.getRowData();
    dsOrganization.insertRowData(rowIndex + 1, true, newRowData);
    dsOrganization.deleteRow(rowIndex);
    dsOrganization.commit();

    grd1.selectRows([rowIndex + 1]);

    setListOrder();
}


/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(/* cpr.events.CGridMouseEvent */ e){
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;

    var dsOrganization = app.lookup("dsOrganization");

    if (e.cellIndex == 2) {

        var popUpInfo = dsOrganization.getRow(grdList.getSelectedRowIndex()).getValue("INFO_NO");
        var orgCode = dsOrganization.getRow(grdList.getSelectedRowIndex()).getValue("INST_NO");
        
        
        if (popUpInfo == "01"){
            util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationDetailManage1_3", "기관 상세 조회", 940, 760, function(e) {
    
                var dialog = e.control;
    
            }, {"orgCode" : orgCode});
        }else if (popUpInfo == "02"){
            
            var detailUrl = "app/itgcms/sysmgmt/02_institute/RsfrInstDetail";
            var detailTitle = "자원제공기관 상세 정보 설정";
            
            var voInitValue = { "TYPE"    : "READ" 
                              , "INST_NO" : orgCode     
                              };
            
            util.Dialog.open(app, detailUrl, detailTitle, 940, 760, function(e) {
                
                var dialog = e.control;
                var voReturnVal = dialog.returnValue;
                
                if (!ValueUtil.isNull(voReturnVal)) {
                    
                }
            }, voInitValue);              
        }
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){

    var dmListParam = app.lookup("dmListParam");
        console.log("시도:::::" + dmListParam.getValue("CTPV_CD"));
        console.log("시군구:::::" + dmListParam.getValue("SGG_CD"));
        console.log("단위:::::" + dmListParam.getValue("unitSystem"));
    if (
//        (dmListParam.getValue("orgType") == null || dmListParam.getValue("orgType") == "") &&
        (dmListParam.getValue("unitSystem") == null || dmListParam.getValue("unitSystem") == "") &&
        (dmListParam.getValue("SGG_CD") == null || dmListParam.getValue("SGG_CD") == "") &&
        (dmListParam.getValue("CTPV_CD") == null || dmListParam.getValue("CTPV_CD") == "") &&
        (dmListParam.getValue("orgName") == null || dmListParam.getValue("orgName") == "")
    ) {
        util.Msg.alert(app, "검색 값이 없습니다.");
        return;
    }

    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
            // 그리드 타이틀 건수 추가
            var rowCnt = app.lookup("dsOrganization").getRowCount();
            app.lookup("comGridTitle1").rowCount = rowCnt;
            util.Control.redraw(app, "grpData");
        }
    });
}


/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnSave = e.control;

      util.Submit.send(app, "subSaveOrganization", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.", null, function(){
             
                //util.Control.redraw(app, ["tre1"]);
                util.Submit.send(app, "subOrganization", function(pbSuccess2) {
                    if (pbSuccess2) {
                        util.Msg.notify(app, "INF-M005");
                    }
                });
            });
        }
    });
}


/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnReset = e.control;

    var cmb_CTPV_NM = app.lookup("cmb_CTPV_NM");
    cmb_CTPV_NM.value = "";

    var cmb_SGG_NM = app.lookup("cmb_SGG_NM");
    cmb_SGG_NM.value = "";

    var cmb2 = app.lookup("cmb2");
    cmb2.value = "";

    var ipb1 = app.lookup("ipb1");
    ipb1.value = "";

    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
        }
    });
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트.
 */
function onIpb1Keydown(e){
    var ipb1 = e.control;

    if (e.keyCode == 13) {

        var dmListParam = app.lookup("dmListParam");

        if (
//            (dmListParam.getValue("orgType") == null || dmListParam.getValue("orgType") == "") &&
            (dmListParam.getValue("unitSystem") == null || dmListParam.getValue("unitSystem") == "") &&
            (dmListParam.getValue("SGG_CD") == null || dmListParam.getValue("SGG_CD") == "") &&
            (dmListParam.getValue("CTPV_CD") == null || dmListParam.getValue("CTPV_CD") == "") &&
            (dmListParam.getValue("orgName") == null || dmListParam.getValue("orgName") == "")
        ) {
            util.Msg.alert(app, "검색 값이 없습니다.");
            return;
        }

        util.Submit.send(app, "subOrganization", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.notify(app, "INF-M001");

                // 그리드 타이틀 건수 추가
                var rowCnt = app.lookup("dsOrganization").getRowCount();
                app.lookup("comGridTitle1").rowCount = rowCnt;
                util.Control.redraw(app, "grpData");
            }
        });
    }
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click2(e){

    var btn8 = e.control;
    app.close();
}

/*
 * "선택" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick2(e){
    var btnSave = e.control;

    var grd1 = app.lookup("grdList");
    var sels = grd1.getCheckRowIndices();

    if (sels.length != 1) {
        util.Msg.alert(app, "항목을 선택해주시기 바랍니다.");
        return;
    }

    var dsList = app.lookup("dsOrganization");

    var row = dsList.getRowData(sels[0]);

    var dmReturn = app.lookup("dmReturn");
    dmReturn.build(row);

    app.getHost().returnValue = dmReturn;

    app.close();
}

/*
 * 그리드에서 row-check 이벤트 발생 시 호출.
 * Grid의 RowCheckbox가 체크 되었을 때 발생하는 이벤트. (columnType=checkbox)
 */
function onGrdListRowCheck(e){

    var grdList = e.control;

    grdList.clearAllCheck();
    grdList.setCheckRowIndex(e.rowIndex, true);
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){

    var btnSearch = e.control;
    var dmListParam = app.lookup("dmListParam");
    dmListParam.reset();
    
    app.lookup("dmListParam").setValue("unitSystem", untTaskwk);
    util.Control.redraw(app, ["grpSearch"]);
}


function sggSelect(cptvSeCd){
    
    // 2022-09-22 YOO.CHI.HOON
    if (ValueUtil.isNull(cptvSeCd)) return false;     // 시도구분코드
    
    var vcLv1Cmb = app.lookup("cmb_CTPV_NM");        // 시도콤보박스
    var vcLv2Cmb = app.lookup("cmb_SGG_NM");         // 시군구콤보박스
    
    vcLv2Cmb.setFilter("value == '' || getValue('CTPV_SE_CD') =='" + cptvSeCd + "'");
    
    if (vcLv1Cmb.value == "36"){            //시종특별자치시
        util.Control.setEnable(app, false, "cmb_SGG_NM");
    }else{
        util.Control.setEnable(app, true , "cmb_SGG_NM");
    }
    // 시도구분코드 변경시 시군구 콤보 초기화
    vcLv2Cmb.putValue("");    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_CTPV_NMSelectionChange(e){
   
    var cmb_CTPV_NM = e.control;
    
    sggSelect(cmb_CTPV_NM.value);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_SGG_NMSelectionChange(e){
    var cmb_SGG_NM = e.control;
    
    var vcCtpvSeCd = app.lookup("dmListParam").getValue("CTPV_SE_CD");
    
//    if (ValueUtil.isNull(vcCtpvSeCd)){
//        
//        util.Msg.alert(app, "시도명을 선택바랍니다.", null, function(){
//            
//            util.Control.setFocus(app, "cmb_CTPV_NM");
//        }, "시도명");
//    }
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeyup(e){
    var group = e.control;
    
    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        onBtnSearchSearch();
    }    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    onBtnSearchSearch();
}
