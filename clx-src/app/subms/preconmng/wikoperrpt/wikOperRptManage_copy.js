/************************************************
 * @파일명 : wikOperRptManage.js
 * @프로그램명 :  
 * @작성자 : Lee Seoung Jae
 * @작성일자: 2022. 1. 12. 오전 9:50:22
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var loginInfo = util.Auth;
var typeInfo = 'READ'; //CRUD 타입

var auth = false; //쓰기 권한이 있는지 판단하는 변수
//검색 또는 초기화 시 입력한 한국어교육 누적시간/기타교육 누적시간, 평가 및 특이사항 내용을 저장하기 위한 변수
var klangEduAccmltHr = "";
var etcEduAccmlHr = "";
var rptCn = "";
var searchFlag = false; // 조회를 하지않고 저장을 선택 시 조회 후 저장 가능하다는 문구 띄우기 위한 변수

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();
//=================================================================================
// [Function]
//================================================================================= 

//연계현황의 건수에 따라 컬럼수를 조정함
function setLinkInfo() {
    var grdLinkInfo = app.lookup("grdLinkInfo");
    var dsLinkData = app.lookup("dsLinkData");
    var dsLinkInfo = app.lookup("dsLinkInfo");
    
    // 동적으로 생성한 컬럼 그리드에서 삭제(그리드 초기화)
    grdLinkInfo.resetGrid();
    
    // 동적으로 생성한 데이터 셋 컬럼 삭제(데이터셋 초기화)
    dsLinkInfo.clear(true);
    dsLinkInfo.addRow();
    dsLinkInfo.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
    
    if (dsLinkData.getRowCount() > 0) {
        for (var idx = 0; idx < dsLinkData.getRowCount(); idx++) {
            var grdColNm = dsLinkData.getValue(idx, "PRTPNT_LINK_PRECON_SE_NM");
            var grdCellIdx = grdLinkInfo.header.getCellIndices();
            var grdColCnt = grdCellIdx.length;
            
            dsLinkInfo.addColumn(new cpr.data.header.DataHeader(grdColNm, cpr.data.tabledata.DataType.NUMBER));
            
            dsLinkInfo.setValue(0, grdColNm, dsLinkData.getValue(idx, "COUNT_LINK_PRECON"));
            
            grdLinkInfo.addColumn({
                columnLayout: [{
                    width: "200px"
                }],
                header: [{
                    constraint: {
                        rowIndex: 0,
                        colIndex: grdColCnt,
                        colSpan: 1,
                        rowSpan: 1
                    },
                    configurator: function(cell) {
                        cell.text = grdColNm;
                    }
                }],
                detail: [{
                    constraint: {
                        rowIndex: 0,
                        colIndex: grdColCnt
                    },
                    configurator: function(cell) {
                        cell.columnName = grdColNm;
                        cell.style.css({
                            "text-align": "right"
                        });
                    }
                }]
            });
        }
    }
}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            app.lookup("grdWeekMng").setCellValue(0, "PRGRS_HR", app.lookup("dsWikOperRpt").getValue(0, "KLANG_EDU_ACCMLT_HR"));
            app.lookup("grdWeekMng").setCellValue(1, "PRGRS_HR", app.lookup("dsWikOperRpt").getValue(0, "ETC_EDU_ACCMLT_HR"));
            app.lookup("grdWeekMng").setRowState(0, cpr.data.tabledata.RowState.UNCHANGED);
            app.lookup("grdWeekMng").setRowState(1, cpr.data.tabledata.RowState.UNCHANGED);
            
            if (loginInfo.getUserInfo(app, "INST_NO") ==
                app.lookup("dsWikOperRpt").getValue(0, "INST_NO")) {
                auth = true;
            } else {
                auth = false;
            }
            
            setLinkInfo();
            
            app.lookup("cmnImageViewer").removeAllViewImage();
            app.lookup("cmnMultifileUpload1").getFiles(function() {
                var files = app.lookup("cmnMultifileUpload1").getFileList();
                app.lookup("cmnImageViewer").addViewImage(files);
            });
            
            if (psStatus == "READ" || psStatus == "UPDATE") {
                setBtnVisible(psStatus);
                
                app.lookup("cmb1").selectItemByValue(app.lookup("dsWikOperRpt").getValue(0, "INST_NO"));
                app.lookup("cmb6").selectItemByValue(app.lookup("dsWikOperRpt").getValue(0, "RESRCE_NO"));
                
                app.lookup("cmnDateRangePicker").startDate = app.lookup("dsWikOperRpt").getValue(0, "PRD_BGNG_YMD");
                app.lookup("cmnDateRangePicker").endDate = app.lookup("dsWikOperRpt").getValue(0, "PRD_END_YMD");
                
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                
            } else if (psStatus == "save") {
                setDtlCrud(psStatus);
                setBtnVisible("READ");
                
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
                
            }
            app.lookup("grpSearch").redraw();
            app.lookup("grpWeekMng").redraw();
            app.lookup("grpPgmInfo").redraw();
            app.lookup("grpLinkInfo").redraw();
            app.lookup("grpAppr").redraw();
            app.lookup("grpPhoto").redraw();
            app.lookup("grpFile").redraw();
        }
    });
}

/**
 * 등록/수정 시 검색 목록 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doSearchList(psStatus) {
    //조회 서브미션 호출
    util.Submit.send(app, "subSearchList", function(pbSuccess) {
        if (pbSuccess) {
            setLinkInfo();
            //            app.lookup("dsWeekMng").setValue(0, "PRGRS_HR", klangEduAccmltHr);
            //            app.lookup("dsWeekMng").setValue(1, "PRGRS_HR", etcEduAccmlHr);
            app.lookup("dsWeekMng").setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            app.lookup("cmnAutoHeightTextarea1").value = rptCn;
            setBtnVisible(psStatus);
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");
            
            app.lookup("grpSearch").redraw();
            app.lookup("grpWeekMng").redraw();
            app.lookup("grpPgmInfo").redraw();
            app.lookup("grpLinkInfo").redraw();
            app.lookup("grpAppr").redraw();
            app.lookup("grpPhoto").redraw();
            app.lookup("grpFile").redraw();
            searchFlag = false;
        }
    });
}

/**
 * 데이터 저장
 */
function doSave(psStatus) {
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            //저장여부
            app.setAppProperty("mbIsSave", true);
            if (psStatus == "DELETE") {
                var voHostApp = app.getHostAppInstance();
                
                if (voHostApp.hasAppMethod("selectMdiItem")) {
                    voHostApp.callAppMethod("selectMdiItem", 1, app.getAppProperty("mbIsSave"));
                }
            } else {
                doList("save");
            }
        }
    });
}

/**
 * 리스트로부터 넘어온 데이터 초기화, 초기 세팅
 */
function setDtlData(psType, psData) {
    app.lookup("cmb1").focus();
    
    //이전 조회값들 초기화
    app.lookup("dmDtlParam").clear();
    app.lookup("dmSearch").clear();
    app.lookup("dsWeekMng").clear();
    app.lookup("dsPgmInfo").clear();
    app.lookup("dsLinkInfo").clear();
    app.lookup("dsWikOperRpt").clear();
    app.lookup("dsLinkData").clear();
    app.lookup("cmnMultifileUpload1").removeAllFiles();
    app.lookup("cmnImageViewer").removeAllViewImage();
    
    typeInfo = 'READ';
    auth = false;
    klangEduAccmltHr = "";
    searchFlag = false;
    etcEduAccmlHr = "";
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (psType == "CREATE") {
            app.lookup("dmDtlParam").build(psData);
            app.lookup("dsWikOperRpt").clear();
            app.lookup("dsWeekMng").clear();
            app.lookup("dsPgmInfo").clear();
            app.lookup("dsLinkInfo").clear();
            app.lookup("dsLinkData").clear();
            app.lookup("dsWikOperRpt").insertRowData(0);
            
            setDtlCrud(psType);
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
            
        } else if (psType == "READ") {
            app.lookup("dmDtlParam").build(psData);
            setDtlCrud(psType);
            if (typeInfo != "READ") {
                doList(psType);
            }
        }
    });
    
}
exports.setDtlData = setDtlData;

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    var voHostApp = app.getHostAppInstance();
    
    app.lookup("cmb6").setFilter("getValue('BIZ_YR') == #dmSearch.getValue('PRD_BGNG_YMD').substr(0,4) " +
        "||getValue('BIZ_YR') == #dmSearch.getValue('PRD_END_YMD').substr(0,4)");
    
    if (psType == "READ") {
        app.lookup("cmb6").setFilter("");
        app.lookup("comBtnSearch1").visible = false;
        util.Control.setReadOnly(app, true, "grpData");
        util.Control.setReadOnly(app, true, "grpSearch");
        
        typeInfo = "READ";
        
        app.lookup("cmnMultifileUpload1").removeAllFiles();
        app.lookup("cmnImageViewer").removeAllViewImage();
        
        doList(typeInfo);
    } else if (psType == "save") {
        app.lookup("cmb6").setFilter("");
        app.lookup("comBtnSearch1").visible = false;
        util.Control.setReadOnly(app, true, "grpData");
        util.Control.setReadOnly(app, true, "grpSearch");
        
        typeInfo = "READ";
        
    } else {
        if (psType == "CREATE") {
            app.lookup("comBtnSearch1").visible = true;
            app.lookup("cmb1").value = loginInfo.getUserInfo(app, "INST_NO");
            // 2023.06.02 이상훈 - DS변경(서비스실행사업 -> 자원)
            app.lookup("cmnDateRangePicker").startDate = moment().subtract(6, 'days').format('YYYYMMDD');
            app.lookup("cmnDateRangePicker").endDate = moment().format('YYYYMMDD');
            if (app.lookup("cmb6").getItemByValue(app.lookup("dmDtlParam").getValue("RESRCE_NO")))
                app.lookup("cmb6").selectItemByValue(app.lookup("dmDtlParam").getValue('RESRCE_NO'));
            else
                app.lookup("cmb6").selectItemByValue(app.lookup("dsResrce").getValue(0, 'RESRCE_NO'));
            app.lookup("cmnAutoHeightTextarea1").value = "한국어 : \n특기 적성 : \n운영 전반 : \n홍보 : \n다음 주 특이사항 : ";
            typeInfo = "CREATE";
            
            util.Control.setReadOnly(app, false, "grpData");
            util.Control.setReadOnly(app, false, "grpSearch");
            
            app.lookup("cmb1").focus();
        }
        if (psType == "UPDATE") {
            app.lookup("comBtnSearch1").visible = true;
            util.Control.setReadOnly(app, false, "grpData");
            util.Control.setReadOnly(app, false, "grpSearch");
            util.Control.setReadOnly(app, true, "ipb2");
            typeInfo = "UPDATE";
        }
    }
    setBtnVisible(psType);
    util.Control.redraw(app, "grpData");
}

/**
 * 버튼 visible 셋팅
 */
function setBtnVisible(psType) {
    app.lookup("grpFltBtns").visible = true;
    if (psType == "READ") {
        if (auth == true) {
            util.Control.setVisible(app, true, ["btnRevise", "btnList", "btnDelete"]);
            util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        } else {
            util.Control.setVisible(app, false, ["btnRevise", "btnList", "btnDelete", "btnSave"]);
            util.Control.setVisible(app, true, ["btnList"]);
        }
    } else if (psType == "LIST") {
        app.lookup("grpFltBtns").visible = false;
    } else if (psType == "UPDATE") {
        util.Control.setVisible(app, false, ["btnRevise", "btnDelete", "btnList"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
    } else {
        util.Control.setVisible(app, false, ["btnRevise", "btnDelete", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnList", "btnSave"]);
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
    // 교육기간 초기값 임시적용 (현재일 + 7일)
    var vcDateRangePicker = app.lookup("cmnDateRangePicker");
    // 시작일 초기값은 컴포넌트에서 현재일자를 받아옴(바인딩된 데이터맵의 defaultValue = Today)
    // 현재 화면에서 현재일자를 받아와서 넣어줘도 가능함 moment().format("YYYYMMDD")
    var vsStartDate = vcDateRangePicker.startDate;
}

/*
 * 사용자 정의 컨트롤에서 range-before-value-change 이벤트 발생 시 호출.
 * 기간선택 컴포넌트 before-value-change 이벤트 (e.userData["startDate"], e.userData["endDate"])
 */
function onCmnDateRangePickerRangeBeforeValueChange2(e) {
    var cmnDateRangePicker = e.control;
    
    var vsStartDate = e.userData["startDate"];
    var vsEndDate = e.userData["endDate"];
    
    // 두 날짜 사이의 차이 계산(diff) moment.js 구글링
    var vnDayDuration = moment(vsEndDate).diff(moment(vsStartDate), "days");
    
    if (vnDayDuration > 6) {
        util.Msg.alert(app, "시작일자로 부터 최대 7일까지 조회 가능합니다.");
        // 이후 이벤트 동작 중단 처리
        e.preventDefault();
    }
    searchFlag = true;
}

/*
 * 사용자 정의 컨트롤에서 add-file 이벤트 발생 시 호출.
 */
function onCmnMultifileUpload1AddFile(e) {
    var cmnMultifileUpload1 = e.control;
    var vaNewFile = e.files;
    
    if (vaNewFile.length == 0) return false;
    
    // 조회시 파일을 업로드 할경우 
    // app.lookup("cmnMultifileUpload1").getFiles(); 로 해당하는 첨부파일들을 전부 파일업로드 컨트롤에 업로드합니다.
    // 이 후 var files = app.lookup("cmnMultifileUpload1").getFileList()로 파일을 가져와서
    // app.lookup("cmnImageViewer").addViewImage(files); 뷰어 이미지에 등록합니다.
    
    // 화면에 미리보기될 이미지 파일을 추가합니다. 전체 파일중 이미지 파일만 뷰어에 등록됩니다. 
    app.lookup("cmnImageViewer").addViewImage(vaNewFile);
}

/*
 * 사용자 정의 컨트롤에서 remove-file 이벤트 발생 시 호출.
 * 파일을 삭제 후 발생하는 이벤트입니다.
 */
function onCmnMultifileUpload1RemoveFile(e) {
    var cmnMultifileUpload1 = e.control;
    var vaNewFile = e.files;
    util.Msg.notify(app, "선택하신 파일이 삭제되었습니다");
    app.lookup("cmnImageViewer").removeViewImage(vaNewFile);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e) {
    var comBtnSearch1 = e.control;
    var dmSearch = app.lookup("dmSearch");
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    klangEduAccmltHr = app.lookup("grdWeekMng").getCellValue(0, 2);
    etcEduAccmlHr = app.lookup("grdWeekMng").getCellValue(1, 2);
    rptCn = app.lookup("cmnAutoHeightTextarea1").value;
    
    doSearchList(typeInfo);
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e) {
    
    app.lookup("grpFltBtns").visible = false;
    var voHostApp = app.getHostAppInstance();
    
    if (voHostApp.hasAppMethod("selectMdiItem")) {
        voHostApp.callAppMethod("selectMdiItem", 1, app.getAppProperty("mbIsSave"));
    }
    
    setBtnVisible("LIST");
    app.setAppProperty("mbIsSave", false);
    
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e) {
    var btnRevise = e.control;
    searchFlag = false;
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    setDtlCrud("UPDATE");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var dsWikOperRpt = app.lookup("dsWikOperRpt");
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    if (searchFlag) {
        util.Msg.alert(app, "조회 버튼을 눌러 조회를 한 후에 저장이 가능합니다.");
        return false;
    }
    
    dsWikOperRpt.setValue(0, "KLANG_EDU_ACCMLT_HR", app.lookup("grdWeekMng").getCellValue(0, "PRGRS_HR"));
    dsWikOperRpt.setValue(0, "ETC_EDU_ACCMLT_HR", app.lookup("grdWeekMng").getCellValue(1, "PRGRS_HR"));
    // 2023.06.02 이상훈 - 서비스실행사업번호 => 자원번호
    dsWikOperRpt.setValue(0, "RESRCE_NO", app.lookup("cmb6").value);
    dsWikOperRpt.setValue(0, "INST_NO", app.lookup("cmb1").value);
    dsWikOperRpt.setValue(0, "PRD_BGNG_YMD", app.lookup("cmnDateRangePicker").startDate);
    dsWikOperRpt.setValue(0, "PRD_END_YMD", app.lookup("cmnDateRangePicker").endDate);
    
    if (typeInfo == 'CREATE') {
        app.lookup("dsWikOperRpt").setRowStateAll(cpr.data.tabledata.RowState.INSERTED);
    } else if (typeInfo == 'UPDATE') {
        app.lookup("dsWikOperRpt").setRowStateAll(cpr.data.tabledata.RowState.UPDATED);
    }
    
    //여기 조만간 작성하기(20220913). max 지정해 주면됨.
    if ((dsWikOperRpt.getValue(0, "KLANG_EDU_ACCMLT_HR") * 1) > (app.lookup("dsWeekMng").getValue(0, "PLAN_HR") * 1) ||
        (dsWikOperRpt.getValue(0, "ETC_EDU_ACCMLT_HR") * 1) > (app.lookup("dsWeekMng").getValue(1, "PLAN_HR") * 1)) {
        util.Msg.alert(app, "진행시간이 계획시간보다 큽니다.");
        return false;
    }
    
    util.Msg.confirm(app, "CRM-M001", null, function() {
        //첨부파일 저장, 파일 저장 후 doSave함수 실행(서브미션)
        app.lookup("cmnMultifileUpload1").send(doSave);
    }, null, "저장확인");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    setDtlCrud("READ");
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e) {
    util.Msg.confirm(app, "CRM-M002", null, function() {
        if (userInfo["DEL_BUTTON_USE_YN"] != "Y") {
            util.Msg.alert(app, "삭제 권한이 없습니다.");
            return;
        }
        typeInfo = "DELETE";
        app.lookup("dsWikOperRpt").deleteRow(0);
        doSave("DELETE");
        
    }, null, "삭제확인");
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear2(e) {
    var comBtnSearch1 = e.control;
    
    app.lookup("cmb1").value = loginInfo.getUserInfo(app, "INST_NO");
    if (typeInfo != 'UPDATE') {
        // 2023.06.02 이상훈 - DS변경(서비스실행사업 -> 자원)
        app.lookup("cmb6").selectItemByValue(app.lookup("dsResrce").getValue(0, 'RESRCE_NO'));
        app.lookup("cmnDateRangePicker").startDate = moment().format('YYYYMMDD');
        app.lookup("cmnDateRangePicker").endDate = moment().add(6, 'days').format('YYYYMMDD');
        util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
    } else {
        // 2023.06.02 이상훈 - getValue 컬럼 변경 (서비스실행사업번호 -> 자원번호)
        app.lookup("cmb6").selectItemByValue(app.lookup("dsWikOperRpt").getValue(0, "RESRCE_NO"));
        app.lookup("cmnDateRangePicker").startDate = app.lookup("dsWikOperRpt").getValue(0, "PRD_BGNG_YMD");
        app.lookup("cmnDateRangePicker").endDate = app.lookup("dsWikOperRpt").getValue("PRD_END_YMD");
        
        app.lookup("cmnMultifileUpload1").removeAllFiles();
        app.lookup("cmnImageViewer").removeAllViewImage();
        doList(typeInfo);
        
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb6SelectionChange(e) {
    var cmb6 = e.control;
    searchFlag = true;
}

/*
 * 사용자 정의 컨트롤에서 range-value-change 이벤트 발생 시 호출.
 * 기간선택 컴포넌트 value-change 이벤트 (e.userData["startDate"], e.userData["endDate"])
 */
function onCmnDateRangePickerRangeValueChange(e) {
    var cmnDateRangePicker = e.control;
    var cmb6 = app.lookup("cmb6");
    
    if (!cmb6.getItemByValue(cmb6.value) || ValueUtil.isNull(cmb6.value)) {
        if (cmb6.getItemCount() == 1) {
            cmb6.selectItem(0);
        } else {
            cmb6.selectItem(1);
        }
    }
}