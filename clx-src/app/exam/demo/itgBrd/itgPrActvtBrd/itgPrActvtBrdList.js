/************************************************
 * @파일명 : itgPrActvtBrdList.js
 * @프로그램명 :  
 * @작성자 : Lee SangHoon
 * @작성일자: 2023. 04. 24. 오후 2:09:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 

var util = createCommonUtil();

// 시스템 코드
var msBbscttTypeSeCd = "009"; //게시글유형코드(홍보현황 009)
var msTaskwkSeCd = null; //단위시스템 코드

// 로그인 사용자 정보
/** @type cpr.data.DataMap */
var voUserInfoMap = util.Auth.getUserInfo(app);
var voUserInfo = voUserInfoMap.getDatas();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            var dsBoardList = app.lookup("dsBoardList");
            var dmPage = app.lookup("dmPage").getDatas();
            
            // 게시글 순번 계산
            for (var idx = 0; idx < dsBoardList.getRowCount(); idx++) {
                var row = dsBoardList.getRow(idx);
                
                var sn = dmPage["totalCount"] - idx - (dmPage["pageNo"] - 1) * dmPage["pageRowCount"];
                
                row.setValue("SN", sn);
                row.setState(cpr.data.tabledata.RowState.UNCHANGED);
            }
            
            app.lookup("cmbCtpvCd").focus();
            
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
 * 데이터 삭제 서브미션 호출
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
 */
function selectMdiItem(pnItemId) {
    
    if (pnItemId == 1) {
        doList();
    }
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    
}
exports.selectMdiItem = selectMdiItem;

/**
 * 게시글 상세 화면 데이터 전달 및 화면 구성정보 전달
 * @param {"CREATE" | "READ"} pbType 게시글 상세 조회 타입
 */
function setDtlData(psType) {
    
    var vcEmbDtl = app.lookup("embDtl");
    var voDsBoardList = app.lookup("dsBoardList");
    var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
    
    var vnBrdSeq = "";
    
    if (psType == "READ") { // 조회        
        vnBrdSeq = voDsBoardList.getValue(vnRowIdx, "UNITY_BBSCTT_ESNTAL_NO");
    }
    
    vcEmbDtl.ready(function() {
        var voInfo = {
            BBSCTT_TYPE_SE_CD: msBbscttTypeSeCd, // 게시판 유형코드
            TASKWK_SE_CD: msTaskwkSeCd, // 단위업무 구분코드
            BBSCTT_ESNTAL_NO: vnBrdSeq, // 게시글 고유번호
            type: psType
        }
        vcEmbDtl.callAppMethod("setMasterData", voInfo);
    });
    
    // 게시판 상세 탭 이동
    selectMdiItem(2);
}

/**
 * init 서브미션 이후 동작시킬 onLoad 동작
 */
function _onLoad() {
    
    /*공통 서비스 호출 (공통코드, 현재일자)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            var userInstNo = voUserInfo["INST_NO"];
            var vcEmbDtl = app.lookup("embDtl");
            
            var initValue = {
                TYPE_CD: msBbscttTypeSeCd,
                TASKWK_SE_CD: msTaskwkSeCd,
                TASK_SYS_SE_CD_DATAS: app.lookup("dsCmbTaskSysSeCd").getRowDataRanged(),
                CTGRYB_SE_CD_DATAS: app.lookup("dsCmbCtgrybSeCd").getRowDataRanged()
            }
            
            // 상세 화면 목록을 우선 로드한다.
            vcEmbDtl.forceRun(function() {
                vcEmbDtl.setAppProperty("initValue", initValue);
            });
            
            app.lookup("grdBoardList").resizableColumns = "all";
            
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e) {
    
    // 관리자 권한(00: 시스템총괄관리자, 10: 총괄관리자, 20: 기관관리자, 30: 사업담당자, 40:담당자)
    var vsGroupAuthrtSeCd = voUserInfo["GROUP_AUTHRT_SE_CD"].substr(1, 2);
    
    if (vsGroupAuthrtSeCd == "00" || vsGroupAuthrtSeCd == "10") {
        util.DataMap.setValue(app, "dmInit", "adminYN", "Y");
    }
    
    // 현재 메뉴의 단위업무구분코드
    msTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK");
    
    // 게시판 유형구분코드 전달(홍보현황 009)
    util.DataMap.setValue(app, "dmInit", "strBbscttTypeSeCd", msBbscttTypeSeCd);
    // 조회조건 단위업무구분코드 삽입
    util.DataMap.setValue(app, "dmInit", "strTaskwkSeCd", msTaskwkSeCd);
    
    // 게시판 유형에 따른 기관별 카테고리 반환
    util.Submit.send(app, "subInit", function(pbSuccess) {
        if (pbSuccess) {
            _onLoad();
        }
    });
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick( /* cpr.events.CGridMouseEvent */ e) {
    var grdBoardList = e.control;
    
    var vsColType = grdBoardList.detail.getColumn(e.cellIndex).columnType;
    
    // 체크박스 컬럼 선택시 예외처리    
    if (vsColType == "checkbox") return false;
    
    setDtlData("READ");
    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange( /* cpr.events.CSelectionEvent */ e) {
    
    doList();
    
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
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(e) {
    var btnSearch = e.control;
    
    // 조회 버튼을 클릭한 재조회시 페이지 번호 초기화
    app.lookup("dmPage").setValue("pageNo", 1);
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    var btnSearch = e.control;
    
    app.lookup("dmPage").reset();
    app.lookup("dmSearchParam").reset();
    app.lookup("dsBoardList").clearData();
    
    util.DataMap.setValue(app, "dmSearchParam", "strStartDate", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    util.DataMap.setValue(app, "dmSearchParam", "strEndDate", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);    
    
    util.Control.redraw(app, "grpSearchCont");  
    util.Control.redraw(app, "grpData");
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGridBeforeDelete(e) {
    var comBtnGrid = e.control;
    
    // delete 이벤트 막기처리
    e.preventDefault();
    
    var voDsBrdList = app.lookup("dsBoardList");
    var vaRowIdxs = util.Grid.getCheckedRowIndex(app, "grdBoardList");
    
    if (vaRowIdxs.length == 0) {
        util.Msg.alert(app, "삭제할 게시글을 선택하세요.");
        return false;
    }
    
    /* 
     * 목록에서 선택 삭제시 관리자 권한이기 때문에 게시글 삭제 권한을 체크하지않음
     * 최상위에 공지된 목록과 기본 게시글에 중복체크 한경우 체크
     */
    var vaHighRowIdxs = vaRowIdxs.filter(function(rIdx) {
        var vsHighLightYn = voDsBrdList.getValue(rIdx, "HIGH_LIGHT_YN");
        return vsHighLightYn == "Y";
    });
    
    if (vaHighRowIdxs.length != 0) {
        
        vaHighRowIdxs.forEach(function(rHIdx) {
            
            var vaDufRowidxs = vaRowIdxs.filter(function(rIdx) {
                return rHIdx == rIdx;
            });
            
            if (vaDufRowidxs.length > 1) { // 같은 로우가 2개 이상이면
                var vnItemIdx = vaRowIdxs.indexOf(rHIdx);
                
                if (vnItemIdx > -1) {
                    vaRowIdxs.splice(vnItemIdx, 1);
                }
            }
        });
    }
    
    util.Msg.confirm(app, "CRM-M002", null, function() {
        
        vaRowIdxs.forEach(function(each, idx) {
            each = each - idx;
            util.Grid.deleteRow(app, "grdBoardList", each);
        });
        
        // 삭제
        doDelete();
    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbCtpvCdSelectionChange(e) {
    var cmbCtpvCd = e.control;
    var vsNewCtpvVal = cmbCtpvCd.value;
    
    var vcCmbSggCd = app.lookup("cmbSggCd");
    var vcCmbInstNo = app.lookup("strInstNm");
    
    if (!vcCmbSggCd.getItemByValue(vcCmbSggCd.value))
        vcCmbSggCd.selectItem(0);
    if (!vcCmbInstNo.getItemByValue(vcCmbInstNo.value))
        vcCmbInstNo.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSggCdSelectionChange(e) {
    var cmbSggCd = e.control;
    var vsNewSggVal = cmbSggCd.value;
    var vcCmbInstNo = app.lookup("strInstNm");
    
    if (!vcCmbInstNo.getItemByValue(vcCmbInstNo.value))
        vcCmbInstNo.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSearchSelectionChange(e) {
    var cmbSearch = e.control;
    var ipbSearch = app.lookup("ipbSearch");
    
    if (cmbSearch.value == '5') {
        ipbSearch.clear();
        ipbSearch.inputFilter = '[0-9]';
    } else
        ipbSearch.inputFilter = '';
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
    
    app.lookup("btnSearch").setNextControl(app.lookup("cmbCtpvCd"));
    
    util.DataMap.setValue(app, "dmSearchParam", "strStartDate", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    util.DataMap.setValue(app, "dmSearchParam", "strEndDate", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);    
    
    util.Control.redraw(app, "grpSearchCont");      
}

// 메인화면에서 호출
function mainCall(paramData) {
    var vcEmbDtl = app.lookup("embDtl");
    vcEmbDtl.ready(function() {
        vcEmbDtl.callAppMethod("setMasterData", paramData);
    });
    
    // 게시판 상세 탭 이동
    selectMdiItem(2);
}
exports.mainCall = mainCall;

/*
 * 그리드에서 row-check 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 되었을 때 발생하는 이벤트.
 */
function onGrdBoardListRowCheck(e) {
    var grdBoardList = e.control;
    
    var userInstNo = util.Auth.getUserInfo(app, "INST_NO");
    var bbscttInstNo = util.Grid.getCellValue(app, "grdBoardList", "OGDP_INST_NO");
    if (userInstNo != bbscttInstNo) {
        app.lookup("grdBoardList").setCheckRowIndex(e.rowIndex, false);
    }
}