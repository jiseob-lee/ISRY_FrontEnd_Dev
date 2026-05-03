/************************************************
 * @파일명 : dynamicBoard.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 2. 16. 오후 4:03:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 

var util = createCommonUtil();

// 게시판, 게시글 시퀀스
var msBrdId = null;
var mbAdmin = false; // 관리자 여부
var mbFirstAddSearch = true; // 목록에 추가된 컬럼의 조회조건 생성시 첫번째 조건 여부

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 공통코드 존재시 공통 데이터 셋 생성
 * @param {String} psData
 */
function createCmnDataSet(psData) {
    
    var voDsBoardColList = app.lookup("dsBoardColList");
    var voData = JSON.parse(psData);
    var vaCmnDsNm = [];
    
    for (var i = 0; i < voDsBoardColList.getRowCount(); i++) {
        var vsCmnCd = voDsBoardColList.getValue(i, "CMMNS_CD_ID");
        
        if (!ValueUtil.isNull(vsCmnCd)) {
            var vsDsNm = "ds" + voDsBoardColList.getValue(i, "NTABRD_COL_ESNTAL_ID") + vsCmnCd;
            var dataSet = new cpr.data.DataSet(vsDsNm);
            dataSet.parseData({
                "columns": [{
                        "name": "CMMNS_CD_VALUE"
                    },
                    {
                        "name": "CMMNS_CD_VALUE_NM"
                    }
                ]
            });
            app.register(dataSet);
            
            dataSet.build(voData[vsDsNm]);
            vaCmnDsNm.push(vsDsNm);
        }
    }
    
    return vaCmnDsNm;
}

/**
 * 게시판 구성을 위한 데이터 정보 조회
 */
function doInit() {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subInit", function(pbSuccess) {
        if (pbSuccess) {
            var embDtl = app.lookup("embDtl");
            
            var vsBoardId = util.DataMap.getValue(app, "dmBoardInfo", "NTABRD_ESNTAL_NO");
            
            // 게시판 구성을 위한 정보 컬럼 관리
            if (ValueUtil.isNull(vsBoardId)) {
                
                util.Msg.alert(app, "게시판 정보를 정상적으로 조회하지 못했습니다.");
                return false;
            }
            
            // 게시판 추가 컬럼 관리
            var initValue;
            
            if (util.DataSet.getRowCount(app, "dsBoardColList") > 0) {
                var vsResText = app.lookup("subInit").xhr.responseText;
                
                // 공통코드 존재시 공통 데이터 셋 생성
                var vaDsCmnNm = createCmnDataSet(vsResText);
                
                // 조회된 추가 컬럼 정보로 목록 그리드를 재구성한다.                
                setGridConfig();
                
                var voDsCmn = {};
                vaDsCmnNm.forEach(function(keyNm) {
                    voDsCmn[keyNm] = app.lookup(keyNm);
                });
                
                initValue = {
                    "dmBoardInfo": app.lookup("dmBoardInfo"),
                    "dsCmnList": voDsCmn,
                    "dsColList": app.lookup("dsBoardColList")
                }
                
            } else {
                initValue = {
                    "dmBoardInfo": app.lookup("dmBoardInfo"),
                    "dsCmnList": null,
                    "dsColList": app.lookup("dsBoardColList")
                }
                
                // 조회수 사용 여부 체크
                var vsRdcntYn = util.DataMap.getValue(app, "dmBoardInfo", "RDCNT_INDCT_YN");
                if (vsRdcntYn == "Y") {
                    app.lookup("grdBoardList").columnVisible(6, true);
                }
            }
            if (app.lookup("dsBoardColList").getConditionalRowCount("NTABRD_COL_SRTNG_SQNCE != ''") > 0) {
                app.lookup("btnExpand").click();
            }
            
            // 상세 화면 목록을 우선 로드한다.
            embDtl.forceRun(function() {
                embDtl.setAppProperty("initValue", initValue);
            });
            
            var dsBoardColList2 = app.lookup("dsBoardColList2");
            dsBoardColList2.clear();
            
            app.lookup("dsBoardColList").copyToDataSet(dsBoardColList2);
            dsBoardColList2.commit();
            
        }
    });
}

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            setAddColData();
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doDelete() {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subDelete", function(pbSuccess) {
        if (pbSuccess) {
            
            doList("save");
        }
    });
}

/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 * @param {Boolean} pbReSearchYn 재조회 여부
 */
function selectMdiItem(pnItemId, pbReSearchYn) {
    
    if (pnItemId == 1) {
        doList();
    }
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    
}
exports.selectMdiItem = selectMdiItem;

/**
 * 게시글 추가 컬럼 데이터를 입력합니다.
 */
function setAddColData() {
    
    var voDsBrdList = app.lookup("dsBoardList");
    var vnRowCnt = voDsBrdList.getRowCount();
    
    for (var i = 0; i < vnRowCnt; i++) {
        var vnBrdSeq = voDsBrdList.getValue(i, "BBSCTT_ESNTAL_NO");
        var vsColIdList = voDsBrdList.getValue(i, "NTABRD_COL_ESNTAL_ID_LIST");
        
        if (!ValueUtil.isNull(vsColIdList)) {
            var vaColIdList = vsColIdList.substr(1).split("|");
            var vaColDataList = voDsBrdList.getValue(i, "NTABRD_COL_CN_LIST").substr(1).split("|");
            
            vaColIdList.forEach(function(colId, idx) {
                // 게시글 목록용 데이터 삽입
                voDsBrdList.putValue(i, colId, vaColDataList[idx]);
            });
        }
    }
}

/**
 * 게시글 추가 컬럼 데이터를 입력합니다.
 */
function setAddColData2() {
    
    var voDsBrdList = app.lookup("dsBoardList2");
    var vnRowCnt = voDsBrdList.getRowCount();
    
    for (var i = 0; i < vnRowCnt; i++) {
        var vnBrdSeq = voDsBrdList.getValue(i, "BBSCTT_ESNTAL_NO");
        var vsColIdList = voDsBrdList.getValue(i, "NTABRD_COL_ESNTAL_ID_LIST");
        
        if (!ValueUtil.isNull(vsColIdList)) {
            var vaColIdList = vsColIdList.substr(1).split("|");
            var vaColDataList = voDsBrdList.getValue(i, "NTABRD_COL_CN_LIST").substr(1).split("|");
            
            vaColIdList.forEach(function(colId, idx) {
                // 게시글 목록용 데이터 삽입
                voDsBrdList.putValue(i, colId, vaColDataList[idx]);
            });
        }
    }
}

/**
 * 추가 컬럼의 검색조건을 생성합니다.
 * @param {Object} poInfo 추가 컬럼 정보
 */
function addColSearch(poInfo) {
    
    var voDsBoardColList = app.lookup("dsBoardColList");
    var vcGrpAddSearch = app.lookup("grpAddSearch");
    var voDmAddSearchParam = app.lookup("dmAddSearchParam");
    
    var vsColId = poInfo["NTABRD_COL_ESNTAL_ID"];
    
    var vsColType = poInfo["NTABRD_COL_TYPE_NM"];
    var vnColSize = poInfo["LIST_CONTRO_SIZEA_SZ"];
    var vnBindCode = poInfo["CMMNS_CD_ID"];
    
    var vsDmColNm = vsColId + "_" + vsColType;
    voDmAddSearchParam.addColumn(new cpr.data.header.DataHeader(vsDmColNm, "string"), "");
    
    var grpAddColSearch = new cpr.controls.Container("grpAddColSearch" + vsColId);
    var formLayout = new cpr.controls.layouts.FormLayout();
    formLayout.topMargin = "0px";
    formLayout.rightMargin = "0px";
    formLayout.bottomMargin = "0px";
    formLayout.leftMargin = "0px";
    formLayout.horizontalSpacing = "5px";
    
    if (mbFirstAddSearch) {
        formLayout.setColumns(["58px", "1fr"]); // 검색조건 라인 맞추기위해 58px
        mbFirstAddSearch = false;
    } else {
        formLayout.setColumns(["32px", "1fr"]); // 레이블 두글자 최소넓이
    }
    
    formLayout.setColumnAutoSizing(0, true);
    formLayout.setRows(["1fr"]);
    grpAddColSearch.setLayout(formLayout);
    
    (function(container) {
        
        var label = new cpr.controls.Output("optlabel" + vsColId);
        label.value = poInfo["NTABRD_COL_NM"];
        label.style.setClasses(["label"]);
        container.addChild(label, {
            "colIndex": 0,
            "rowIndex": 0
        });
        
        var vcCtrl;
        
        if (vsColType == "TEXT") {
            vcCtrl = new cpr.controls.InputBox("ipb" + vsColId);
            vcCtrl.fieldLabel = poInfo["NTABRD_COL_NM"];
            vcCtrl.bind("value").toDataMap(voDmAddSearchParam, vsDmColNm);
            
            vcCtrl.addEventListener("keydown", function( /* cpr.events.CKeyboardEvent */ e) {
                if (e.keyCode == cpr.events.KeyCode.ENTER) {
                    //Enter키 입력시, 조회 버튼 클릭 이벤트 발생
                    doList();
                }
            });
            
        } else {
            
            if (vsColType == "COMBO") {
                vcCtrl = new cpr.controls.ComboBox("cmb" + vsColId);
                vcCtrl.addItem(new cpr.controls.Item("전체", ""));
            } else if (vsColType == "CHECK") {
                vcCtrl = new cpr.controls.CheckBox("chk" + vsColId);
            } else if (vsColType == "RADIO") {
                vcCtrl = new cpr.controls.ComboBox("rdb" + vsColId);
                vcCtrl.addItem(new cpr.controls.Item("전체", ""));
            } else if (vsColType == "DATE") {
                vcCtrl = new cpr.controls.DateInput("dti" + vsColId);
            }
            
            vcCtrl.fieldLabel = poInfo["NTABRD_COL_NM"];
            vcCtrl.bind("value").toDataMap(voDmAddSearchParam, vsDmColNm);
            
            var vsDsNm = "ds" + vsColId + vnBindCode;
            
            app.getAllDataControls().forEach(function(dataCtrl) {
                if (dataCtrl.id == vsDsNm && dataCtrl.type == "dataset") {
                    vcCtrl.setItemSet(app.lookup(vsDsNm), {
                        "label": "CMMNS_CD_VALUE_NM",
                        "value": "CMMNS_CD_VALUE"
                    });
                }
            });
        }
        
        container.addChild(vcCtrl, {
            "colIndex": 1,
            "rowIndex": 0
        });
    })(grpAddColSearch);
    
    // 동적컬럼 조회조건 컨트롤 크기 조절
    vnColSize = vnColSize * 1 + 100;
    var voConst = {
        "width": vnColSize + "px",
        "height": "25px"
    };
    vcGrpAddSearch.addChild(grpAddColSearch, voConst);
    
    var vcBtnExpand = app.lookup("btnExpand");
    if (!vcBtnExpand.visible) {
        vcBtnExpand.visible = true;
    }
}

/**
 * 목록을 구성할 데이터 셋을 동적으로 구성합니다.
 */
function setDrawDataSet() {
    
    var voDsBrdList = app.lookup("dsBoardList");
    var voDsBrdColList = app.lookup("dsBoardColList");
    var vnColListRowCnt = voDsBrdColList.getRowCount();
    
    var voDsBrdDrawColList = app.lookup("dsBoardDrawColList");
    
    // 게시판 default 컬럼을 결합합니다.    
    for (var i = 0; i < vnColListRowCnt; i++) {
        
        // 게시글 리스트에 추가 컬럼 ID 생성
        var vsColId = voDsBrdColList.getValue(i, "NTABRD_COL_ESNTAL_ID");
        voDsBrdList.addColumn(new cpr.data.header.DataHeader(vsColId, "string"));
        
        var vnListOrder = voDsBrdColList.getValue(i, "NTABRD_COL_SRTNG_SQNCE");
        
        if (!ValueUtil.isNull(vnListOrder)) {
            voDsBrdColList.setValue(i, "NTABRD_COL_SRTNG_SQNCE", vnListOrder + 2); // 번호, 제목 컬럼 각 +1
            var rowData = voDsBrdColList.getRowData(i);
            
            // 추가 컬럼의 조회조건 생성
            if (rowData["NTABRD_TMPT_SE_CD"] == '1')
                addColSearch(rowData);
            
            voDsBrdDrawColList.addRowData(rowData);
        }
    }
    
    // 게시판 기본 컬럼 구성 데이터
    var vaDefData = [{
            "NTABRD_ESNTAL_NO": msBrdId,
            "NTABRD_COL_ESNTAL_ID": "",
            "NTABRD_COL_NM": "_checkboxColumn",
            "NTABRD_COL_TYPE_NM": "CHECK_BOX",
            "NTABRD_COL_SRTNG_SQNCE": 0,
            "LIST_CONTRO_SIZEA_SZ": 40
        },
        {
            "NTABRD_ESNTAL_NO": msBrdId,
            "NTABRD_COL_ESNTAL_ID": "BBSCTT_SN",
            "NTABRD_COL_NM": "번호",
            "NTABRD_COL_TYPE_NM": "SEQ_NUMBER",
            "NTABRD_COL_SRTNG_SQNCE": 1,
            "LIST_CONTRO_SIZEA_SZ": 50
        },
        {
            "NTABRD_ESNTAL_NO": msBrdId,
            "NTABRD_COL_ESNTAL_ID": "BBSCTT_TTL_NM",
            "NTABRD_COL_NM": "제목",
            "NTABRD_COL_TYPE_NM": "TITLE",
            "NTABRD_COL_SRTNG_SQNCE": 2,
            "LIST_CONTRO_SIZEA_SZ": ""
        },
        {
            "NTABRD_ESNTAL_NO": msBrdId,
            "NTABRD_COL_ESNTAL_ID": "FRST_REG_DT",
            "NTABRD_COL_NM": "등록일",
            "NTABRD_COL_TYPE_NM": "DATE",
            "NTABRD_COL_SRTNG_SQNCE": voDsBrdDrawColList.getRowCount() + 3,
            "LIST_CONTRO_SIZEA_SZ": ""
        },
        {
            "NTABRD_ESNTAL_NO": msBrdId,
            "NTABRD_COL_ESNTAL_ID": "FRST_RGTR_NM",
            "NTABRD_COL_NM": "작성자",
            "NTABRD_COL_TYPE_NM": "TEXT",
            "NTABRD_COL_SRTNG_SQNCE": voDsBrdDrawColList.getRowCount() + 4,
            "LIST_CONTRO_SIZEA_SZ": ""
        },
        {
            "NTABRD_ESNTAL_NO": msBrdId,
            "NTABRD_COL_ESNTAL_ID": "",
            "NTABRD_COL_NM": "첨부",
            "NTABRD_COL_TYPE_NM": "ATFINO",
            "NTABRD_COL_SRTNG_SQNCE": voDsBrdDrawColList.getRowCount() + 5,
            "LIST_CONTRO_SIZEA_SZ": 60
        },
        {
            "NTABRD_ESNTAL_NO": msBrdId,
            "NTABRD_COL_ESNTAL_ID": "RDCNT_NOCS",
            "NTABRD_COL_NM": "조회수",
            "NTABRD_COL_TYPE_NM": "TEXT",
            "NTABRD_COL_SRTNG_SQNCE": voDsBrdDrawColList.getRowCount() + 6,
            "LIST_CONTRO_SIZEA_SZ": 80
        },
    ]
    
    vaDefData.forEach(function(rowData) {
        voDsBrdDrawColList.addRowData(rowData);
    });
    
    voDsBrdDrawColList.setSort("NTABRD_COL_SRTNG_SQNCE");
    
}

function setDrawDataSet2() {
    
    var voDsBrdList = app.lookup("dsBoardList2");
    var voDsBrdColList = app.lookup("dsBoardColList2");
    var vnColListRowCnt = voDsBrdColList.getRowCount();
    
    var voDsBrdDrawColList = app.lookup("dsBoardDrawColList2");
    
    // 게시판 default 컬럼을 결합합니다.    
    for (var i = 0; i < vnColListRowCnt; i++) {
        
        // 게시글 리스트에 추가 컬럼 ID 생성
        var vsColId = voDsBrdColList.getValue(i, "NTABRD_COL_ESNTAL_ID");
        voDsBrdList.addColumn(new cpr.data.header.DataHeader(vsColId, "string"));
        
        var vnListOrder = voDsBrdColList.getValue(i, "NTABRD_COL_SRTNG_SQNCE");
        
        if (!ValueUtil.isNull(vnListOrder)) {
            voDsBrdColList.setValue(i, "NTABRD_COL_SRTNG_SQNCE", vnListOrder + 2); // 번호, 제목 컬럼 각 +1
            var rowData = voDsBrdColList.getRowData(i);
            
            // 추가 컬럼의 조회조건 생성
            //if (rowData["NTABRD_TMPT_SE_CD"] == '1')
            //addColSearch(rowData);
            
            voDsBrdDrawColList.addRowData(rowData);
        }
    }
    
    // 게시판 기본 컬럼 구성 데이터
    var vaDefData = [{
            "NTABRD_ESNTAL_NO": msBrdId,
            "NTABRD_COL_ESNTAL_ID": "",
            "NTABRD_COL_NM": "_checkboxColumn",
            "NTABRD_COL_TYPE_NM": "CHECK_BOX",
            "NTABRD_COL_SRTNG_SQNCE": 0,
            "LIST_CONTRO_SIZEA_SZ": 40
        },
        {
            "NTABRD_ESNTAL_NO": msBrdId,
            "NTABRD_COL_ESNTAL_ID": "BBSCTT_SN",
            "NTABRD_COL_NM": "번호",
            "NTABRD_COL_TYPE_NM": "SEQ_NUMBER",
            "NTABRD_COL_SRTNG_SQNCE": 1,
            "LIST_CONTRO_SIZEA_SZ": 50
        },
        {
            "NTABRD_ESNTAL_NO": msBrdId,
            "NTABRD_COL_ESNTAL_ID": "BBSCTT_TTL_NM",
            "NTABRD_COL_NM": "제목",
            "NTABRD_COL_TYPE_NM": "TITLE",
            "NTABRD_COL_SRTNG_SQNCE": 2,
            "LIST_CONTRO_SIZEA_SZ": ""
        },
        {
            "NTABRD_ESNTAL_NO": msBrdId,
            "NTABRD_COL_ESNTAL_ID": "FRST_REG_DT",
            "NTABRD_COL_NM": "등록일",
            "NTABRD_COL_TYPE_NM": "DATE",
            "NTABRD_COL_SRTNG_SQNCE": voDsBrdDrawColList.getRowCount() + 3,
            "LIST_CONTRO_SIZEA_SZ": ""
        },
        {
            "NTABRD_ESNTAL_NO": msBrdId,
            "NTABRD_COL_ESNTAL_ID": "FRST_RGTR_NM",
            "NTABRD_COL_NM": "작성자",
            "NTABRD_COL_TYPE_NM": "TEXT",
            "NTABRD_COL_SRTNG_SQNCE": voDsBrdDrawColList.getRowCount() + 4,
            "LIST_CONTRO_SIZEA_SZ": ""
        },
        {
            "NTABRD_ESNTAL_NO": msBrdId,
            "NTABRD_COL_ESNTAL_ID": "",
            "NTABRD_COL_NM": "첨부",
            "NTABRD_COL_TYPE_NM": "ATFINO",
            "NTABRD_COL_SRTNG_SQNCE": voDsBrdDrawColList.getRowCount() + 5,
            "LIST_CONTRO_SIZEA_SZ": 60
        },
        {
            "NTABRD_ESNTAL_NO": msBrdId,
            "NTABRD_COL_ESNTAL_ID": "RDCNT_NOCS",
            "NTABRD_COL_NM": "조회수",
            "NTABRD_COL_TYPE_NM": "TEXT",
            "NTABRD_COL_SRTNG_SQNCE": voDsBrdDrawColList.getRowCount() + 6,
            "LIST_CONTRO_SIZEA_SZ": 80
        },
    ]
    
    vaDefData.forEach(function(rowData) {
        voDsBrdDrawColList.addRowData(rowData);
    });
    
    voDsBrdDrawColList.setSort("NTABRD_COL_SRTNG_SQNCE");
    
}

/**
 * 게시글 목록 그리드를 그립니다.
 */
function setGridConfig() {
    
    // 데이터 셋 설정
    setDrawDataSet();
    setDrawDataSet2();
    
    var vcGridList = app.lookup("grdBoardList");
    var voDsBrdDrawColList = app.lookup("dsBoardDrawColList");
    var voDsBrdDrawColList2 = app.lookup("dsBoardDrawColList2");
    
    /**
     * 그리드 헤더 cells 에 적용할 configurator를 설정합니다.
     * @param {Number} pnColIdx
     * @param {String} psColId 컬럼 ID
     * @param {String} psColNm 컬럼명
     */
    function _setGridHeaderConfigurator(pnColIdx, psColId, psColNm) {
        
        var configurator = {
            "constraint": {
                "rowIndex": 0,
                "colIndex": pnColIdx
            },
            "configurator": function(cell) {
                cell.filterable = false;
                cell.sortable = false;
                
                if (psColNm == "_checkboxColumn") {
                    cell.columnType = "checkbox";
                } else {
                    cell.text = psColNm;
                    cell.targetColumnName = psColId; // 필터 다이얼로그 타겟 컬럼명
                }
            }
        }
        
        return configurator;
    }
    
    /**
     * 그리드 디테일 cells 에 적용할 configurator 를 설정합니다.
     * @param {Number} colIndex
     * @param {String} psColId 컬럼 ID
     * @param {String} psColNm 컬럼명
     * @param {String} psColType? 디테일 셀에 배치할 컨트롤
     */
    function _setGridDetailConfigurator(colIndex, psColId, psColNm, psColType) {
        var voDsBoardColList = app.lookup("dsBoardColList");
        var configurator = {
            "constraint": {
                "rowIndex": 0, // 그리드 디테일이 단일 행인 경우
                "colIndex": colIndex
            },
            "configurator": function(cell) {
                
                if (psColNm == "_checkboxColumn") {
                    cell.columnType = "checkbox"
                } else {
                    cell.columnType = "normal"; // columnType : [normal, rowindex, checkbox] 세 가지 지원
                    cell.columnName = psColId;
                    
                    if (!ValueUtil.isNull(psColType)) {
                        
                        if (psColType == "SEQ_NUMBER") { // 번호                            
                            cell.control = (function() {
                                var vcOptSeq = new cpr.controls.Output("optSeq");
                                vcOptSeq.style.css({
                                    "text-align": "center"
                                });
                                vcOptSeq.bind("value").toExpression("RETE_ESNTAL_NO == 0 ? BBSCTT_SN : \"\"");
                                return vcOptSeq;
                            })();
                            cell.controlConstraint = {}
                        } else if (psColType == "TITLE") { // 제목
                            cell.style.css({
                                "text-align": "left"
                            });
                            cell.control = (function() {
                                var vcTreeCell = new cpr.controls.gridpart.renderer.TreeCell();
                                vcTreeCell.showLines = true;
                                vcTreeCell.showRootLines = false;
                                vcTreeCell.useIcon = false;
                                vcTreeCell.style.item.bindClass().toExpression("HIGH_LIGHT_YN == \"Y\" AND DEPTH_LEVEL == \"1\" ? (NEW_BBSCTT == \"Y\" ? 'board-title-high-light new-icon' :'board-title-high-light') : (RLS_YN == \"N\" ? (NEW_BBSCTT == \"Y\" ? 'board-title-lock new-icon' : 'board-title-lock') : (NEW_BBSCTT == \"Y\" ? 'new-icon' : ''))");
                                vcTreeCell.bind("level").toExpression("DEPTH_LEVEL");
                                vcTreeCell.bind("value").toDataColumn("BBSCTT_TTL_NM");
                                return vcTreeCell;
                            })();
                            cell.controlConstraint = {};
                        } else if (psColType == "TEXT") {
                            
                        } else if (psColType == "DATE") {
                            
                            cell.control = (function() { // 디테일에 배치 할 컨트롤 설정      
                                var vcDateCtrl = new cpr.controls.DateInput();
                                vcDateCtrl.bind("value").toDataColumn(psColId);
                                
                                return vcDateCtrl;
                            })();
                            
                        } else if (psColType == "ATFINO") {
                            cell.control = (function() {
                                var vcOptAtfino = new cpr.controls.Output("optAtfino");
                                vcOptAtfino.style.css({
                                    "text-align": "center"
                                });
                                vcOptAtfino.style.bindClass().toExpression("ATFI_CNT != 0 ? \"file\" : \"\"");
                                return vcOptAtfino;
                            })();
                        } else {
                            var voCmnRowData = voDsBoardColList.findFirstRow("NTABRD_COL_ESNTAL_ID == '" + psColId + "'").getRowData();
                            var vsDsNm = "ds" + psColId + voCmnRowData["CMMNS_CD_ID"];
                            var vcCtrl;
                            
                            if (psColType == "COMBO") {
                                vcCtrl = new cpr.controls.ComboBox();
                            } else if (psColType == "CHECK") {
                                vcCtrl = new cpr.controls.CheckBox();
                            } else if (psColType == "RADIO") {
                                vcCtrl = new cpr.controls.ComboBox();
                            } else if (psColType == "DATE") {
                                vcCtrl = new cpr.controls.DateInput();
                            }
                            
                            cell.control = (function() { // 디테일에 배치 할 컨트롤 설정                           
                                vcCtrl.bind("value").toDataColumn(psColId);
                                
                                app.getAllDataControls().forEach(function(dataCtrl) {
                                    if (dataCtrl.id == vsDsNm && dataCtrl.type == "dataset") {
                                        vcCtrl.setItemSet(app.lookup(vsDsNm), {
                                            "label": "CMMNS_CD_VALUE_NM",
                                            "value": "CMMNS_CD_VALUE"
                                        });
                                    }
                                });
                                return vcCtrl;
                            })();
                        }
                    }
                }
            }
        }
        return configurator;
    }
    
    function _setGridDetailConfigurator2(colIndex, psColId, psColNm, psColType) {
        var voDsBoardColList = app.lookup("dsBoardColList2");
        var configurator = {
            "constraint": {
                "rowIndex": 0, // 그리드 디테일이 단일 행인 경우
                "colIndex": colIndex
            },
            "configurator": function(cell) {
                
                if (psColNm == "_checkboxColumn") {
                    cell.columnType = "checkbox"
                } else {
                    cell.columnType = "normal"; // columnType : [normal, rowindex, checkbox] 세 가지 지원
                    cell.columnName = psColId;
                    
                    if (!ValueUtil.isNull(psColType)) {
                        
                        if (psColType == "SEQ_NUMBER") { // 번호                            
                            cell.control = (function() {
                                var vcOptSeq = new cpr.controls.Output("optSeq");
                                vcOptSeq.style.css({
                                    "text-align": "center"
                                });
                                vcOptSeq.bind("value").toExpression("RETE_ESNTAL_NO == 0 ? BBSCTT_SN : \"\"");
                                return vcOptSeq;
                            })();
                            cell.controlConstraint = {}
                        } else if (psColType == "TITLE") { // 제목
                            cell.style.css({
                                "text-align": "left"
                            });
                            cell.control = (function() {
                                var vcTreeCell = new cpr.controls.gridpart.renderer.TreeCell();
                                vcTreeCell.showLines = true;
                                vcTreeCell.showRootLines = false;
                                vcTreeCell.useIcon = false;
                                vcTreeCell.style.item.bindClass().toExpression("HIGH_LIGHT_YN == \"Y\" AND DEPTH_LEVEL == \"1\" ? (NEW_BBSCTT == \"Y\" ? 'board-title-high-light new-icon' :'board-title-high-light') : (RLS_YN == \"N\" ? (NEW_BBSCTT == \"Y\" ? 'board-title-lock new-icon' : 'board-title-lock') : (NEW_BBSCTT == \"Y\" ? 'new-icon' : ''))");
                                vcTreeCell.bind("level").toExpression("DEPTH_LEVEL");
                                vcTreeCell.bind("value").toDataColumn("BBSCTT_TTL_NM");
                                return vcTreeCell;
                            })();
                            cell.controlConstraint = {};
                        } else if (psColType == "TEXT") {
                            
                        } else if (psColType == "DATE") {
                            
                            cell.control = (function() { // 디테일에 배치 할 컨트롤 설정      
                                var vcDateCtrl = new cpr.controls.DateInput();
                                vcDateCtrl.bind("value").toDataColumn(psColId);
                                
                                return vcDateCtrl;
                            })();
                            
                        } else if (psColType == "ATFINO") {
                            cell.control = (function() {
                                var vcOptAtfino = new cpr.controls.Output("optAtfino");
                                vcOptAtfino.style.css({
                                    "text-align": "center"
                                });
                                vcOptAtfino.style.bindClass().toExpression("ATFI_CNT != 0 ? \"file\" : \"\"");
                                return vcOptAtfino;
                            })();
                        } else {
                            
                            var voCmnRowData = voDsBoardColList.findFirstRow("NTABRD_COL_ESNTAL_ID == '" + psColId + "'").getRowData();
                            var vsDsNm = "ds" + psColId + voCmnRowData["CMMNS_CD_ID"];
                            var vcCtrl;
                            
                            if (psColType == "COMBO") {
                                vcCtrl = new cpr.controls.ComboBox();
                            } else if (psColType == "CHECK") {
                                vcCtrl = new cpr.controls.CheckBox();
                            } else if (psColType == "RADIO") {
                                vcCtrl = new cpr.controls.ComboBox();
                            } else if (psColType == "DATE") {
                                vcCtrl = new cpr.controls.DateInput();
                            }
                            
                            cell.control = (function() { // 디테일에 배치 할 컨트롤 설정                           
                                vcCtrl.bind("value").toDataColumn(psColId);
                                
                                app.getAllDataControls().forEach(function(dataCtrl) {
                                    if (dataCtrl.id == vsDsNm && dataCtrl.type == "dataset") {
                                        vcCtrl.setItemSet(app.lookup(vsDsNm), {
                                            "label": "CMMNS_CD_VALUE_NM",
                                            "value": "CMMNS_CD_VALUE"
                                        });
                                    }
                                });
                                return vcCtrl;
                            })();
                        }
                    }
                }
            }
        }
        return configurator;
    }
    
    // 그리드 Config 설정
    /** @type cpr.controls.gridpart.GridConfig */
    var voInitConfig = {
        dataSet: app.lookup("dsBoardList"),
        columns: (function(paRowDatas) {
            var vaColumns = [];
            paRowDatas.forEach(function(rowData, idx) {
                var voColConst = {
                    width: "100px"
                }
                
                if (!ValueUtil.isNull(rowData["LIST_CONTRO_SIZEA_SZ"])) {
                    voColConst["width"] = rowData["LIST_CONTRO_SIZEA_SZ"] + "px";
                }
                
                // 체크박스 컬럼 visible 처리
                if (rowData["NTABRD_COL_TYPE_NM"] == "CHECK_BOX") {
                    
                    if (!mbAdmin) {
                        voColConst["visible"] = false;
                    }
                }
                
                // 조회수 컬럼 visible 처리 확인
                if (rowData["NTABRD_COL_ESNTAL_ID"] == "RDCNT_NOCS") {
                    var vsRdcntYn = util.DataMap.getValue(app, "dmBoardInfo", "RDCNT_INDCT_YN");
                    if (vsRdcntYn != "Y") {
                        voColConst["visible"] = false;
                    }
                }
                
                vaColumns.push(voColConst);
            });
            return vaColumns;
        })(voDsBrdDrawColList.getRowDataRanged()),
        header: {
            rows: [{
                height: "25px"
            }],
            cells: (function(paRowDatas) {
                var vaHeaderCells = [];
                paRowDatas.forEach(function(rowData, idx) {
                    var vsColId = rowData["NTABRD_COL_ESNTAL_ID"];
                    var vsColNm = rowData["NTABRD_COL_NM"];
                    vaHeaderCells.push(_setGridHeaderConfigurator(idx, vsColId, vsColNm));
                });
                return vaHeaderCells;
            })(voDsBrdDrawColList.getRowDataRanged())
        },
        detail: {
            rows: [{
                height: "25px"
            }],
            cells: (function(paRowDatas) {
                var vaDetailCells = [];
                paRowDatas.forEach(function(rowData, idx) {
                    var vsColId = rowData["NTABRD_COL_ESNTAL_ID"];
                    var vsColNm = rowData["NTABRD_COL_NM"];
                    var vsColType = rowData["NTABRD_COL_TYPE_NM"];
                    vaDetailCells.push(_setGridDetailConfigurator(idx, vsColId, vsColNm, vsColType));
                });
                return vaDetailCells;
            })(voDsBrdDrawColList.getRowDataRanged())
        }
    }
    
    // 그리드 Config 설정
    /** @type cpr.controls.gridpart.GridConfig */
    var voInitConfig2 = {
        dataSet: app.lookup("dsBoardList2"),
        columns: (function(paRowDatas) {
            var vaColumns = [];
            paRowDatas.forEach(function(rowData, idx) {
                var voColConst = {
                    width: "100px"
                }
                
                if (!ValueUtil.isNull(rowData["LIST_CONTRO_SIZEA_SZ"])) {
                    voColConst["width"] = rowData["LIST_CONTRO_SIZEA_SZ"] + "px";
                }
                
                // 체크박스 컬럼 visible 처리
                if (rowData["NTABRD_COL_TYPE_NM"] == "CHECK_BOX") {
                    
                    if (!mbAdmin) {
                        voColConst["visible"] = false;
                    }
                }
                
                // 조회수 컬럼 visible 처리 확인
                if (rowData["NTABRD_COL_ESNTAL_ID"] == "RDCNT_NOCS") {
                    var vsRdcntYn = util.DataMap.getValue(app, "dmBoardInfo", "RDCNT_INDCT_YN");
                    if (vsRdcntYn != "Y") {
                        voColConst["visible"] = false;
                    }
                }
                
                vaColumns.push(voColConst);
            });
            return vaColumns;
        })(voDsBrdDrawColList2.getRowDataRanged()),
        header: {
            rows: [{
                height: "25px"
            }],
            cells: (function(paRowDatas) {
                var vaHeaderCells = [];
                paRowDatas.forEach(function(rowData, idx) {
                    var vsColId = rowData["NTABRD_COL_ESNTAL_ID"];
                    var vsColNm = rowData["NTABRD_COL_NM"];
                    vaHeaderCells.push(_setGridHeaderConfigurator(idx, vsColId, vsColNm));
                });
                return vaHeaderCells;
            })(voDsBrdDrawColList2.getRowDataRanged())
        },
        detail: {
            rows: [{
                height: "25px"
            }],
            cells: (function(paRowDatas) {
                var vaDetailCells = [];
                paRowDatas.forEach(function(rowData, idx) {
                    var vsColId = rowData["NTABRD_COL_ESNTAL_ID"];
                    var vsColNm = rowData["NTABRD_COL_NM"];
                    var vsColType = rowData["NTABRD_COL_TYPE_NM"];
                    vaDetailCells.push(_setGridDetailConfigurator2(idx, vsColId, vsColNm, vsColType));
                });
                return vaDetailCells;
            })(voDsBrdDrawColList2.getRowDataRanged())
        }
    }
    
    // 그리드 init 설정
    vcGridList.init(voInitConfig);
    
    var vcGridList2 = app.lookup("grdBoardList2");
    vcGridList2.init(voInitConfig2);
    vcGridList.resizableColumns = "all";
    vcGridList2.resizableColumns = "all";
}

/**
 * 게시글 상세 화면 데이터 전달 및 화면 구성정보 전달
 * @param {"CREATE" | "READ"} pbType 게시글 상세 조회 타입
 */
function setDtlData(psType) {
    
    var vcEmbDtl = app.lookup("embDtl");
    var voDsBoardList = app.lookup("dsBoardList");
    var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
    
    var vnBrdSeq, vnBrdReteSeq;
    
    if (psType == "READ") { // 조회        
        vnBrdSeq = voDsBoardList.getValue(vnRowIdx, "BBSCTT_ESNTAL_NO");
        vnBrdReteSeq = voDsBoardList.getValue(vnRowIdx, "RETE_ESNTAL_NO");
    }
    
    vcEmbDtl.ready(function() {
        var voInfo = {
            NTABRD_ESNTAL_NO: msBrdId, // 게시판 ID 
            BBSCTT_ESNTAL_NO: vnBrdSeq, // 게시글 SEQ
            RETE_ESNTAL_NO: vnBrdReteSeq, // 답글 SEQ(메인 게시글일 경우 0)    
            type: psType
        }
        
        vcEmbDtl.callAppMethod("setMasterData", voInfo);
    });
    
    // 게시판 상세 탭 이동
    selectMdiItem(2);
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e) {
    
    // 로그인 사용자 정보 
    /** @type cpr.data.DataMap */
    var voIserInfoMap = util.Auth.getUserInfo(app);
    var voUserInfo = voIserInfoMap.getDatas();
    app.lookup("dmUserInfo").build(voUserInfo);
    
    // TODO 관리자 권한(임시 테스트를 위해 역할 구분 코드 활용, 1: 총괄관리자, 2 : 관리자, 3 : 사용자)
    var vsGroupAuthrtSeCd = voUserInfo["GROUP_AUTHRT_SE_CD"].substr(1, 2);
    
    // 선택삭제 권한 부여(동일한 조건이지만 추 후 필요를 고려해 구분)
    if (vsGroupAuthrtSeCd == "00" || vsGroupAuthrtSeCd == "10" || vsGroupAuthrtSeCd == "20") { // 총괄 관리자
        app.lookup("grdBoardList").columnVisible(0, true);
        app.lookup("comBtnGrid").visibleDeleteButton = true;
        mbAdmin = true;
    }
    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    /*공통 서비스 호출 (공통코드, 현재일자)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            var voMenuInfo = util.Auth.getMenuInfo(app);
            if (voMenuInfo.get("MENU_NO") == "3549") {
                app.lookup("btnExcelExport").visible = true;
            }
            
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    // 조회 버튼을 클릭한 재조회시 페이지 번호 초기화
    app.lookup("dmPageInfo").setValue("pageNo", 1);
    
    doList();
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick2( /* cpr.events.CGridMouseEvent */ e) {
    
    // 체크박스 컬럼 선택시 예외처리
    if (e.cellIndex == 0) return false;
    
    var vsRlsYn = util.DataSet.getValue(app, "dsBoardList", e.rowIndex, "RLS_YN");
    
    if (vsRlsYn == "N") { // 비공개시 본인 및 관리자만 조회가능
        var vbReadAuth = false;
        
        var vsDepthLevel = util.DataSet.getValue(app, "dsBoardList", e.rowIndex, "DEPTH_LEVEL");
        var vsFrstRgtrId = util.DataSet.getValue(app, "dsBoardList", e.rowIndex, "FRST_RGTR_ID");
        
        if (vsDepthLevel == "1") { // 메인 게시글일 경우
            if (mbAdmin || vsFrstRgtrId == util.DataMap.getValue(app, "dmUserInfo", "USER_ID")) {
                vbReadAuth = true;
            }
        } else { // 답글은 메인게시글 권한으로 보여주도록 조정
            var vsBrdSeq = util.DataSet.getValue(app, "dsBoardList", e.rowIndex, "BBSCTT_ESNTAL_NO");
            var vsFrstRgtrId = app.lookup("dsBoardList").findFirstRow("BBSCTT_ESNTAL_NO == '" + vsBrdSeq + "' && DEPTH_LEVEL == '1'").getValue("FRST_RGTR_ID");
            
            if (mbAdmin || vsFrstRgtrId == util.DataMap.getValue(app, "dmUserInfo", "USER_ID")) {
                vbReadAuth = true;
            }
        }
        
        if (vbReadAuth) {
            setDtlData("READ");
        } else {
            util.Msg.alert(app, "비공개 게시글 입니다.");
        }
    } else {
        setDtlData("READ");
    }
    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange( /* cpr.events.CSelectionEvent */ e) {
    
    doList();
    
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnReset = e.control;
    
    app.lookup("dmSearchParam").reset();
    app.lookup("dmAddSearchParam").reset();
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 버튼(btnExpand)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnExpandClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnExpand = e.control;
    
    // 조회 조건 그룹 보임 처리      
    var vcGrpSearchCont = app.lookup("grpSearch");
    var vcGrpData = app.lookup("grpData");
    var vcBtnExpand = app.lookup("btnExpand");
    
    if (vcGrpSearchCont.getLayout().isRowVisible(1)) {
        vcGrpSearchCont.getLayout().setRowVisible(1, false);
        vcBtnExpand.style.setClasses("btn-header-plus");
        
    } else {
        vcGrpSearchCont.getLayout().setRowVisible(1, true);
        vcBtnExpand.style.setClasses("btn-header-minus");
    }
    
    cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
        var vnHeight = vcGrpSearchCont.getActualRect().height;
        var voConst = {
            height: "calc(100% - " + (vnHeight + 90) + "px)"
        }
        vcGrpSearchCont.getParent().updateConstraint(vcGrpData, voConst);
    });
    
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e) {
    
    // 화면이 오픈될때 메인화면에서 PROGRAM_RM_CN값을 전달함
    if (e.property == "PROGRAM_RM_CN") {
        var vnStrIdx = e.newValue.indexOf("BOARD_ID_");
        if (vnStrIdx == 0) {
            msBrdId = e.newValue.substr(9, e.newValue.length);
            util.DataMap.setValue(app, "dmInit", "strBoardId", msBrdId);
            
            doInit();
        }
    }
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid1BeforeDelete(e) {
    var comBtnGrid1 = e.control;
    
    // delete 이벤트 막기처리
    e.preventDefault();
    
    var voDsBrdList = app.lookup("dsBoardList");
    var vaRowIdxs = util.Grid.getCheckedRowIndex(app, "grdBoardList").reverse();
    
    if (vaRowIdxs.length == 0) {
        util.Msg.alert(app, "삭제할 게시글을 선택하세요.");
        return false;
    }
    
    var vbDeleteAuth = true;
    
    //TODO 삭제권한처리 (목록에서 관리자에게만 삭제권한을 부여함으로 게시글 권한처리 안함)
    //    vaRowIdxs.forEach(function(idx) {
    //        var vsWriterId = voDsBrdList.getValue(idx, "FRST_RGTR_ID");
    //        if (vsWriterId != util.DataMap.getValue(app, "dmUserInfo", "USER_ID")) {
    //            vbDeleteAuth = false;
    //        }
    //    });
    
    if (!vbDeleteAuth) { // 삭제권한이 존재하지 않을시
        util.Msg.alert(app, "게시글에 대한 삭제 권한이 없습니다.");
        return false;
    }
    
    // TODO 삭제시 본인글 권한처리 필요
    util.Msg.confirm(app, "CRM-M002", null, function() {
        
        vaRowIdxs.forEach(function(idx) {
            util.Grid.deleteRow(app, "grdBoardList", idx);
        });
        
        // 삭제
        doDelete();
    });
}

/*
 * 사용자 정의 컨트롤에서 beforeInsert 이벤트 발생 시 호출.
 * 신규버튼 클릭전 호출 이벤트(신규 행 추가전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid1BeforeInsert(e) {
    var comBtnGrid1 = e.control;
    
    e.preventDefault();
    
    setDtlData("CREATE");
}

/*
 * "답글접기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e) {
    app.lookup("dmPageInfo").setValue("pageNo", 1);
    app.lookup("dmSearchParam").setValue("replyYn", 1);
    doList();
    util.Control.setVisible(app, false, "btn2");
    util.Control.setVisible(app, true, "btn1");
}

/*
 * "답글펼치기" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    app.lookup("dmPageInfo").setValue("pageNo", 1);
    app.lookup("dmSearchParam").setValue("replyYn", 0);
    doList();
    util.Control.setVisible(app, false, "btn1");
    util.Control.setVisible(app, true, "btn2");
}

/*
 * "엑셀다운로드" 버튼(btnExcelExport)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnExcelExportClick(e) {
    var btnExcelExport = e.control;
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList2", function(pbSuccess) {
        if (pbSuccess) {
            
            setAddColData2();
            
            var vcCtrl = app.lookup("grdBoardList2");
            var _app = vcCtrl.getAppInstance();
            var exportTitle = "단위 테스트 게시판 목록";
            
            util.Grid.exportData(_app, vcCtrl.id, exportTitle, null, "xlsx", null, !app.getAppProperty("exportHiddenColumns"), app.getAppProperty("exportExcludePart"));
            
        }
    });
}