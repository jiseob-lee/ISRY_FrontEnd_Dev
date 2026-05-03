/************************************************
 * @파일명 : surveyHistory.js
 * @프로그램명 :  
 * @작성자 : Park.Seong.Won
 * @작성일자: 2022. 10. 25. 오전 11:36:05
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var vsFormat = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat); // 오늘일자
var vsToday = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)

var search = null;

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
        app.lookup("cmb2").focus();
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            columnAdd();
            
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 */
function selectMdiItem(pnItemId, pbIsSave) {
    var grd1 = app.lookup("grd1");
    
    switch (pnItemId) {
        case 1:
            app.lookup("dmSearch").build(search);
            if (pbIsSave)
                doList("save");
            break;
        case 2:
            
            break;
    }
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
}
exports.selectMdiItem = selectMdiItem;

/**
 * 목록화면에서 전달받은 정보구성
 */
function setDtlData() {
    var vcEmbDtl = app.lookup("embApp");
    var grdList = app.lookup("grd1");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    voDmDtlParam.build(grdList.getSelectedRow().getRowData());
    
    vcEmbDtl.ready(function() {
        var voEmbApp = vcEmbDtl.getEmbeddedAppInstance();
        
        if (voEmbApp.hasAppMethod("setDtlData"))
            voEmbApp.callAppMethod("setDtlData", voDmDtlParam.getDatas());
    });
    
    selectMdiItem(2);
}

/**
 * 동적그리드를 위한 데이터셋 설정
 */
function columnAdd() {
    var dsQustnbList = app.lookup("dsQustnbList");
    var dsQustnbQesitm = app.lookup("dsQustnbQesitm");
    var voGrd2 = app.lookup("grd2");
    
    // 동적으로 생성한 컬럼 그리드에서 삭제(그리드 초기화)
    voGrd2.resetGrid();
    
    // 동적으로 생성한 데이터 셋 컬럼 삭제
    for (var i = 0; i < dsQustnbList.getColumnNames().length; i++) {
        if (dsQustnbList.getColumnNames()[i].substr(0, 3) == "col")
            dsQustnbList.deleteColumn(dsQustnbList.getColumnNames()[i]);
    }
    var qesitmCnt = 0;
    for (var idx = 0; idx < dsQustnbQesitm.getRowCount(); idx++) {
        var qesitmSqnce = dsQustnbQesitm.getValue(idx, "QESITM_SQNCE");
        if (Number(qesitmSqnce) > Number(qesitmCnt))
            qesitmCnt = qesitmSqnce;
    }
    
    for (var idx = 0; idx <= qesitmCnt; idx++) {
        //        console.log("idx", idx);
        var colNm = dsQustnbQesitm.getValue(idx, "QESITM");
        dsQustnbList.addColumn(new cpr.data.header.DataHeader("col" + colNm));
        
        for (var idx2 = 0; idx2 < dsQustnbList.getRowCount(); idx2++) {
            //            console.log("idx2", idx2);
            var Expr = "getValue(\"QUSTNB_MNG_NO\") == '" + dsQustnbList.getRow(idx2).getValue("QUSTNB_MNG_NO") + "' && getValue(\"QESITM\") == '" + colNm + "'";
            var row = dsQustnbQesitm.findUnfilteredFirstRow(Expr)
            if (!ValueUtil.isNull(row)) {
                dsQustnbList.setValue(idx2, "col" + colNm, row.getValue("RSPNS"));
            }
        }
        
        var grdCellIdx = voGrd2.header.getCellIndices();
        var grdColCnt = grdCellIdx.length;
        
        voGrd2.addColumn({
            columnLayout: [{
                width: "50px"
            }],
            header: [{
                constraint: {
                    rowIndex: 0,
                    colIndex: grdColCnt,
                    colSpan: 1,
                    rowSpan: 1
                },
                configurator: function(cell) {
                    cell.text = colNm;
                }
            }],
            detail: [{
                constraint: {
                    rowIndex: 0,
                    colIndex: grdColCnt
                },
                configurator: function(cell) {
                    cell.columnName = colNm;
                    cell.control = (function() {
                        var output_1 = new cpr.controls.Output();
                        output_1.style.css({
                            "text-align": "center"
                        });
                        output_1.bind("value").toDataColumn("col" + colNm);
                        return output_1;
                    })();
                    cell.controlConstraint = {};
                }
            }]
            
        });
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
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            if (app.lookup("dsInstCmb").getRowCount() == 1) {
                var altmntGroupLclasSeCd = app.lookup("dsSrvcExcnBizCmb").getValue(0, "ALTMNT_GROUP_LCLAS_SE_CD");
                app.lookup("dsAltmntGroupCmb").setFilter("UP_CMMNS_CD_VALUE == '" + altmntGroupLclasSeCd + "'");
            }
            
            if (util.Auth.getUserInfo(app, "UNT_TASKWK") == "U07")
                util.Control.setVisible(app, true, "grp14");
            
            onComBtnSearchClear();
            
        }
    });
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd1RowDblclick(e) {
    var voDsList = app.lookup("dsList");
    var voSrvyYn = voDsList.getValue(e.rowIndex, "RSPNS_DT");
    
    if (userInfo["DTL_INQ_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "상세조회 권한이 없습니다.");
        return;
    }
    
    if (ValueUtil.isNull(voSrvyYn))
        util.Msg.alert(app, "설문 응답전입니다.");
    else
        setDtlData();
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e) {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
    
    //    if (ValueUtil.isNull(searchSrvcExcnBizNo) || ValueUtil.isNull(searchQustnbKndSeCd)) {
    //        
    //        util.Msg.alert(app, "WRN-M001", "과정 및 설문지종류");
    //        
    //    } else {
    //        
    //    }
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e) {
    
    var cmnDaterangePicker = app.lookup("cmnDaterangePicker");
    var cmb2 = app.lookup("cmb2");
    var cmb9 = app.lookup("cmb9");
    var cmb10 = app.lookup("cmb10");
    var cmb3 = app.lookup("cmb3");
    
    // 1.검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmSearch");
    
    cmnDaterangePicker.startDate = moment().subtract(1, 'months').format('YYYYMMDD');
    if (cmb2.getItemByValue(moment().year()))
        cmb2.selectItemByValue(moment().year());
    if (cmb9.getItemCount() == 2)
        cmb9.selectItem(1);
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    
    // 2.검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");
    
    // 3. 포커스 설정
    cmb2.focus();
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmb10 = app.lookup("cmb10");
    
    if (cmb10.getItemCount() == 2)
        cmb10.selectItem(1);
    else if (!cmb10.getItemByValue(cmb10.value))
        cmb10.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb10SelectionChange(e) {
    var cmb11 = app.lookup("cmb11");
    
    if (cmb11.getItemCount() == 2)
        cmb11.selectItem(1);
    else if (!cmb11.getItemByValue(cmb11.value))
        cmb11.selectItem(0);
    
    var cmb10 = e.control;
    var cmb2 = app.lookup("cmb2");
    var cmb9 = app.lookup("cmb9");
    
    cmb2.selectItemByValue(cmb10.getSelectionFirst().row.getValue("BIZ_YR"), false);
    cmb9.selectItemByValue(cmb10.getSelectionFirst().row.getValue("INST_NO"), false);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb9SelectionChange2(e) {
    var cmb10 = app.lookup("cmb10");
    
    if (cmb10.getItemCount() == 2)
        cmb10.selectItem(1);
    else if (!cmb10.getItemByValue(cmb10.value))
        cmb10.selectItem(0);
}