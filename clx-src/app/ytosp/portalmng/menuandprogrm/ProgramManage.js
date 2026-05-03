/************************************************
 * ProgramManage.js
 * Created at 2021. 11. 2. 오전 10:23:35.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit( /* cpr.events.CEvent */ e) {
    
    // 버튼권한 처리
    util.Auth.setBtnUseAuth(app, "btnSave");
    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    util.Submit.send(app, "subListProgram", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
            
            //app.lookup("comtitlecsv1").redraw();
        }
    });
    
    var cmb1 = app.lookup("cmb1");
    cmb1.value = 0;
}

/*
 * "저장" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    //var dsEndPoints = app.lookup("dsEndPoints");
    //dsEndPoints.commit();
    
    var cmb1 = app.lookup("cmb1");
    
    var dsEndPoints = app.lookup("dsEndPoints");
    
    cmb1.value = 0;
    dsEndPoints.clearFilter();
    
    var cnt = dsEndPoints.getConditionalRowCount("UNT_SYS_SE_CD == null or UNT_SYS_SE_CD == ''");
    if (cnt > 0) {
        util.Msg.alert(app, "상위 메뉴를 선택해주시기 바랍니다.");
        return;
    }
    
    cnt = dsEndPoints.getConditionalRowCount("PROGRM_NM == null or PROGRM_NM == ''");
    if (cnt > 0) {
        util.Msg.alert(app, "프로그램명을 입력해주시기 바랍니다.");
        return;
    }
    
    cnt = dsEndPoints.getConditionalRowCount("OUTSD_PROGRM_YN == null or OUTSD_PROGRM_YN == ''");
    if (cnt > 0) {
        util.Msg.alert(app, "외부 프로그램 여부를 선택해주시기 바랍니다.");
        return;
    }
    
    cnt = dsEndPoints.getConditionalRowCount("URL_ADDR == null or URL_ADDR == ''");
    if (cnt > 0) {
        util.Msg.alert(app, "호출 URL을 입력해주시기 바랍니다.");
        return;
    }
    
    cnt = dsEndPoints.getConditionalRowCount("PROGRM_USE_SE_CD == null or PROGRM_USE_SE_CD == ''");
    if (cnt > 0) {
        util.Msg.alert(app, "사용구분을 선택해주시기 바랍니다.");
        return;
    }
    
    var dataView_1 = new cpr.data.DataView("dv1", dsEndPoints);
    dataView_1.parseData({
        //"sortCondition": "ATFINO",
        "filterCondition": "getStateString() == 'I' || getStateString() == 'U'"
    });
    
    if (dataView_1 != null && dataView_1.getRowCount() > 0) {
        for (var i = 0; i < dataView_1.getRowCount(); i++) {
            var urlAddr = dataView_1.getValue(i, "URL_ADDR");
            var cnt = dsEndPoints.getConditionalRowCount("URL_ADDR == '" + urlAddr + "'");
            if (cnt > 1) {
                util.Msg.alert(app, urlAddr + "\n호출 URL 이 중복됩니다.");
                return;
            }
        }
    }
    
    var grdList = app.lookup("grdList");
    var rowIndex = grdList.getSelectedRowIndex();
    
    // 그리드 단일 파일 업로드 셋
    app.lookup("cmngridsinglefileupload1").setUploadFileParameter();
    
    util.Submit.send(app, "subSaveProgram", function(pbSuccess) {
        if (pbSuccess) {
            util.Submit.send(app, "subListProgram", function(pbSuccess) {
                //app.lookup("subListProgram").send().then(function () {
                if (pbSuccess) {
                    
                    //app.lookup("comtitlecsv1").redraw();
                    
                    util.Msg.alert(app, "저장되었습니다.", null, function() {
                        
                        if (rowIndex != -1) {
                            var cellIndex = 0;
                            grdList.focusCell(rowIndex, cellIndex);
                        }
                    });
                }
            });
        }
    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb2 = e.control;
    
    //var cmb1 = app.lookup("cmb1");
    
    //var grd1 = app.lookup("grdList");
    
    //if (cmb1.value == 0) {
    //grd1.clearFilter();
    //} else {
    /* 필터하기 */
    //grd1.filter("UNT_SYS_SE_CD == '" + cmb1.value + "'");
    //}
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트.
 */
function onIpb4Keydown2( /* cpr.events.CKeyboardEvent */ e) {
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb4 = e.control;
    
    if (e.keyCode == 13) {
        util.Submit.send(app, "subListProgram", function() {
            //util.Control.redraw(app, ["grpTitle"]);
            //app.lookup("comtitlecsv1").redraw();
        });
    }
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
    
    app.lookup("dmParam").setValue("search", "");
    app.lookup("ipb4").value = "";
    app.lookup("cmb1").value = "0";
    
    var grd1 = app.lookup("grdList");
    grd1.clearFilter();
    
    //util.Submit.send(app, "subListProgram");
    util.Submit.send(app, "subListProgram", function(pbSuccess) {
        if (pbSuccess) {
            //app.lookup("comtitlecsv1").redraw();
            util.Msg.notify(app, "INF-M001");
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch2( /* cpr.events.CUIEvent */ e) {
    /** 
     * @type udc.com.comBtnSearch
     */
    var btnSearch = e.control;
    
    var cmb1 = app.lookup("cmb1");
    
    var grd1 = app.lookup("grdList");
    
    if (cmb1.value == 0) {
        grd1.clearFilter();
    } else {
        /* 필터하기 */
        grd1.filter("UNT_SYS_SE_CD == '" + cmb1.value + "'");
    }
    
    //util.Submit.send(app, "subListProgram");
    util.Submit.send(app, "subListProgram", function(pbSuccess) {
        if (pbSuccess) {
            //app.lookup("comtitlecsv1").redraw();
            util.Msg.notify(app, "INF-M001");
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid1BeforeDelete(e) {
    var comBtnGrid1 = e.control;
    var vsRmCn = util.Grid.getCellValue(app, "grdList", "RM_CN");
    
    if (vsRmCn.indexOf("BOARD_ID") != -1) {
        e.preventDefault();
        util.Msg.alert(app, "게시판 템플릿 프로그램은 게시판 관리 화면에서 삭제가 가능합니다.");
    }
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    var btnSearch = e.control;
    
    app.lookup("dmParam").setValue("search", "");
    app.lookup("ipb4").value = "";
    app.lookup("cmb1").value = "0";
    
    var grd1 = app.lookup("grdList");
    grd1.clearFilter();
    
    //util.Submit.send(app, "subListProgram");
    util.Submit.send(app, "subListProgram", function(pbSuccess) {
        if (pbSuccess) {
            //app.lookup("comtitlecsv1").redraw();
            util.Msg.notify(app, "INF-M001");
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid1Delete(e) {
    var comBtnGrid1 = e.control;
    
    var grdList = app.lookup("grdList");
    var idx = grdList.getSelectedRowIndex();
    
    var dsEndPoints = app.lookup("dsEndPoints");
    dsEndPoints.deleteRow(idx);
}

/*
 * 사용자 정의 컨트롤에서 restore 이벤트 발생 시 호출.
 * 취소 클릭 이벤트
 */
function onComBtnGrid1Restore(e) {
    var comBtnGrid1 = e.control;
    
    var dsEndPoints = app.lookup("dsEndPoints");
    dsEndPoints.revert();
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e) {
    var grdList = e.control;
    
    console.log(e.cellIndex);
    
    if (e.cellIndex == 1) {
        
        /*
                    버튼 클릭 이벤트를 넣어줌
        */
    }
    
    //var grdList = app.lookup("grdList");
    
    var vaHdrCellIdxs = grdList.header.getCellIndices();
    var vaHdrCell = grdList.getColumnLayout().header;
    
    if (vaHdrCellIdxs.length < 1) return false;
    
    vaHdrCellIdxs.forEach(function(cellIdx) {
        var vbHdrVisble = vaHdrCell[cellIdx].visible;
        
        // 숨김 컬럼일경우 예외처리
        if (!vbHdrVisble) return false;
        
        var vsColNm = grdList.detail.getColumn(cellIdx).columnName;
        
        // 사용자명, ID 컬럼 예외처리
        if (vsColNm == e.columnName) {
            console.log(vsColNm + " : " + cellIdx);
        }
    });
}

