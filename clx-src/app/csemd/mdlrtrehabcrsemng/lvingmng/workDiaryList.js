/************************************************
 * @파일명 : workDiaryList.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 9. 13. 오후 5:48:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var user = util.Auth.getUserInfo(app).getDatas();
var createAuth = false;
var dmSearchTmp = null;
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
            
            dmSearchTmp = app.lookup("dmSearch").getDatas();
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
        app.lookup("cmb1").focus();
    });
}

/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 * @param {String} pbIsSave 저장여부(재조회)
 */
function selectMdiItem(pnItemId, pbIsSave) {
    var grpFltBtns = app.lookup("grpFltBtns");
    
    util.Tab.setSelectedTabItemById(app, "mdi1", pnItemId);
    
    switch (pnItemId) {
        case 1:
            onBtnSearchClear();
            app.lookup("dmSearch").build(dmSearchTmp);
            grpFltBtns.visible = true;
            if (pbIsSave)
                doList("save");
            break;
        case 2:
            grpFltBtns.visible = false;
            break;
    }
}
exports.selectMdiItem = selectMdiItem;

function setDtlType(psType) {
    var voDmSearch = app.lookup("dmSearch");
    var vcEmbDtl = app.lookup("embapp1");
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    // 상세전달 파라미터 초기화
    voDmDtlParam.clear();
    
    if (psType == "READ") {
        var vnRowIdx = util.Grid.getIndex(app, "grdList");
        voDmDtlParam.build(voDsList.getRowData(vnRowIdx));
        
    } else if (psType == "CREATE") {
        voDmDtlParam.build(dmSearchTmp);
    }
    
    // 상세화면의 함수를 호출하여 데이터 전달
    vcEmbDtl.ready(function() {
        var voEmbApp = vcEmbDtl.getEmbeddedAppInstance();
        
        if (voEmbApp.hasAppMethod("setDtlData")) {
            voEmbApp.callAppMethod("setDtlData", psType, voDmDtlParam.getDatas());
        }
    });
    
    // 게시판 작성 탭 이동
    selectMdiItem(2);
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    app.lookup("btn1").visible = false;
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            if (app.lookup("dsInstCmb").getRowCount() == 1) {
                var altmntGroupLclasSeCd = app.lookup("dsSrvcExcnBizCmb").getValue(0, "ALTMNT_GROUP_LCLAS_SE_CD");
                app.lookup("dsAltmntGroupSclasSeCd").setFilter("UP_CMMNS_CD_VALUE == '" + altmntGroupLclasSeCd + "'");
            }
            
            // 생활동 담당자에 포함되지 않으면 등록버튼이 보이지 않게함 TODO 만약 해당사업, 생활동에 대한 열람가능이면 여기다 조건추가
            if (app.lookup("dsPic").getColumnData("PIC_NO").includes(user["ENFSN_NO"])) {
                createAuth = true;
                util.Control.setVisible(app, true, ["btn1"]);
            } else {
                createAuth = false;
                util.Control.setVisible(app, false, ["btn1"]);
            }
            
            onBtnSearchClear(e);
        }
    });
    
}

/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    setDtlType("CREATE");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e) {
    var btnSearch = e.control;
    
    if (!util.validate(app, "grpSearch")) return false;
    doList();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick2(e) {
    var grdList = e.control;
    var row = grdList.getSelectedRow();
    var srvcExcn = row.getValue("SRVC_EXCN_BIZ_NO");
    var altmntGroup = row.getValue("ALTMNT_GROUP_SCLAS_SE_CD");
    var dsPic = app.lookup("dsPic");
    
    var readAuth = dsPic.findFirstRow("getValue(\"SRVC_EXCN_BIZ_NO\") == '" + srvcExcn + "' && getValue(\"ALTMNT_GROUP_SCLAS_SE_CD\") == '" + altmntGroup + "'");
    
    if (!readAuth) {
        util.Msg.alert(app, "조회권한이 없습니다.");
        return false;
    }
    setDtlType("READ");
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    util.DataMap.reset(app, "dmSearch");
    
    var cmbBizYr = app.lookup("cmb1");
    if (cmbBizYr.getItemByValue(moment().year()))
        cmbBizYr.selectItemByValue(moment().year());
    
    if (app.lookup("cmb4").getItemCount() == 2)
        app.lookup("cmb4").selectItem(1);
    if (app.lookup("cmb2").getItemCount() == 2)
        app.lookup("cmb2").selectItem(1);
    if (app.lookup("cmb3").getItemCount() == 2)
        app.lookup("cmb3").selectItem(1);
    
    app.lookup("cmnDaterangePicker1").startDate = moment().subtract(1, "month").format("YYYYMMDD");
    
    util.Control.redraw(app, "grpSearch");
    
    app.lookup("cmb1").focus();
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e) {
    var comPageIndex1 = e.control;
    doList();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmb2 = app.lookup("cmb2");
    
    if (cmb2.getItemCount() == 2)
        cmb2.selectItem(1);
    else if (!cmb2.getItemByValue(cmb2.value))
        cmb2.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmb2 = e.control;
    var cmb3 = app.lookup("cmb3");
    var voDsSrvcExcnBizCmb = app.lookup("dsSrvcExcnBizCmb");
    
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else if (!cmb3.getItemByValue(cmb3.value))
        cmb3.selectItem(0);
    
    app.lookup("cmb1").selectItemByValue(voDsSrvcExcnBizCmb.getValue(cmb2.getSelectedDataSetIndices(), "BIZ_YR"), false);
    app.lookup("cmb4").selectItemByValue(voDsSrvcExcnBizCmb.getValue(cmb2.getSelectedDataSetIndices(), "INST_NO"), false);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e) {
    var cmb2 = app.lookup("cmb2");
    var cmb3 = app.lookup("cmb3");
    
    if (cmb2.getItemCount() == 2)
        cmb2.selectItem(1);
    else if (!cmb2.getItemByValue(cmb2.value))
        cmb2.selectItem(0);
    
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else if (!cmb3.getItemByValue(cmb3.value))
        cmb3.selectItem(0);
}