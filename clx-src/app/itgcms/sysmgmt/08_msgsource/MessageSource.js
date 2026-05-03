/************************************************
 * @파일명 : MessageSource.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 2. 27. 오후 6:22:11
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 수정: Kim.MyeongHee 2022-08-01 
 * [2022.8.5. Cha.Yoon.Hee 디자인 수정]
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var msCrudType;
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
    });
}

/**
 * 데이터 저장
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
    });
}

/**
 * 메시지 상세 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setDtlCrud(psType) {
    
    if (psType == "READ") {
        app.lookup("dsList").revert();
        
        util.Control.setReadOnly(app, true, "grpDtl");
        
        if (app.lookup("dsList").getRowCount() > 0) {
            util.Control.setVisible(app, true, ["btnInsert", "btnUpdate"]);
            util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        } else {
            util.Control.setVisible(app, true, ["btnInsert"]);
            util.Control.setVisible(app, false, ["btnSave", "btnRestore", "btnUpdate"]);
        }
        
        msCrudType = "READ";
        
    } else {
        
        util.Control.setReadOnly(app, false, "grpDtl");
        
        if (psType == "CREATE") {
            msCrudType = "CREATE";
            var dmMessage = app.lookup("dmMessage");
            dmMessage.clear();
            dmMessage.setValue("useYn", "Y");
            app.lookup("ipb2").readOnly = false;
            
        } else if (psType == "UPDATE") {
            msCrudType = "UPDATE";
            app.lookup("ipb2").readOnly = true;
        }
        
        util.Control.setVisible(app, false, ["btnInsert", "btnUpdate"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        
    }
    
    util.Control.redraw(app, ["grpDtl"]);
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdId", "CRM")) {
        return false;
    }
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
}

/*
 * "등록" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    /**@type cpr.controls.Grid*/
    var grdList = app.lookup("grdList")
    
    grdList.insertRow(0, false);
    grdList.dataSet.setValue(0, "useYn", "Y");
    
    grdList.selectRows(0, false);
    
    setDtlCrud("CREATE");
    
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick2( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnReset = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    dmSearch.clear();
    util.Control.redraw(app, ["grpSearchContents"]);
    
    var dsList = app.lookup("dsList");
    dsList.clearFilter();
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
    
    var dsList = app.lookup("dsList");
    dsList.clearFilter();
    
    var filterStr = "";
    
    var dmSearch = app.lookup("dmSearch");
    if (dmSearch.getValue("MSSAGE_ID") != null && dmSearch.getValue("MSSAGE_ID") != "") {
        filterStr = "mssageId *= '" + dmSearch.getValue("MSSAGE_ID") + "'";
    }
    if (dmSearch.getValue("MSSAGE_KLANG_CN") != null && dmSearch.getValue("MSSAGE_KLANG_CN") != "") {
        if (filterStr == "") {
            filterStr = "mssageKlangCn *= '" + dmSearch.getValue("MSSAGE_KLANG_CN") + "'";
        } else {
            filterStr += " and mssageKlangCn *= '" + dmSearch.getValue("MSSAGE_KLANG_CN") + "'";
        }
    }
    //console.log("STRT_DATE", dmSearch.getValue("STRT_DATE"));
    if (dmSearch.getValue("STRT_DATE") != null && dmSearch.getValue("STRT_DATE") != "") {
        if (filterStr == "") {
            filterStr = "frstRegDt >= '" + dmSearch.getValue("STRT_DATE") + " 00:00'";
        } else {
            filterStr += " and frstRegDt >= '" + dmSearch.getValue("STRT_DATE") + " 00:00'";
        }
    }
    if (dmSearch.getValue("END_DATE") != null && dmSearch.getValue("END_DATE") != "") {
        if (filterStr == "") {
            filterStr = "frstRegDt <= '" + dmSearch.getValue("END_DATE") + " 24:00'";
        } else {
            filterStr += " and frstRegDt <= '" + dmSearch.getValue("END_DATE") + " 24:00'";
        }
    }
    if (dmSearch.getValue("FRST_RGTR_ID") != null && dmSearch.getValue("FRST_RGTR_ID") != "") {
        if (filterStr == "") {
            filterStr = "frstRgtrId *= '" + dmSearch.getValue("FRST_RGTR_ID") + "'";
        } else {
            filterStr += " and frstRgtrId *= '" + dmSearch.getValue("FRST_RGTR_ID") + "'";
        }
    }
    
    if (filterStr == null || filterStr == "") {
        dsList.clearFilter();
    } else {
        dsList.setFilter(filterStr);
    }
    
    var grdList = app.lookup("grdList");
    if (grdList.getRowCount() == 0) {
        util.Control.setVisible(app, false, ["btnUpdate"]);
    } else {
        util.Control.setVisible(app, true, ["btnUpdate"]);
    }
    
    if (grdList.getSelectedRowIndex() == -1) {
        var dmMessage = app.lookup("dmMessage");
        dmMessage.clear();
    }
    
    util.Control.redraw(app, ["grpDtl"]);
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrdListSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;
    
    var dsList = app.lookup("dsList");
    var dmMessage = app.lookup("dmMessage");
    dmMessage.build(dsList.getRowData(grdList.getSelectedRowIndex()));
    
    //console.log("dmMessage", dmMessage.getDatas());
    
    setDtlCrud("READ");
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnUpdate = e.control;
    
    setDtlCrud("UPDATE");
    
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnRestore = e.control;
    
    setDtlCrud("READ");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnSave = e.control;
    //var grdList = app.lookup("grdList");
    
    //var selectedData = grdList.getSelectedRow().getRowData();
    
    var dmMessage = app.lookup("dmMessage");
    
    if (dmMessage.getValue("mssageId") == null || dmMessage.getValue("mssageId") == "") {
        util.Msg.alert(app, "메시지 ID 를 입력해주시기 바랍니다.");
        return;
    }

    if (dmMessage.getValue("mssageKlangCn") == null || dmMessage.getValue("mssageKlangCn") == "") {
        util.Msg.alert(app, "메시지 한국어를 입력해주시기 바랍니다.");
        return;
    }
    
    //dmMessage.clear();
    
    //dmMessage.setValue("mssageId", selectedData["mssageId"]);
    //dmMessage.setValue("mssageKlangCn", selectedData["mssageKlangCn"]);
    //dmMessage.setValue("mssageEnlCn", selectedData["mssageEnlCn"]);
    //dmMessage.setValue("mssageChnlngCn", selectedData["mssageChnlngCn"]);
    //dmMessage.setValue("mssageJplngCn", selectedData["mssageJplngCn"]);
    //dmMessage.setValue("useYn", selectedData["useYn"]);
    //dmMessage.setValue("frstRgtrId", selectedData["frstRgtrId"]);
    //dmMessage.setValue("frstRegDt", selectedData["frstRegDt"]);
    //dmMessage.setValue("lastMdfrId", selectedData["lastMdfrId"]);
    //dmMessage.setValue("lastMdfcnDt", selectedData["lastMdfcnDt"]);
    
    if (msCrudType == "CREATE") {
        
        util.Submit.send(app, "subSave", function(pbSuccess) {
            if (pbSuccess) {
                var dmResult = app.lookup("dmResult");
                if (dmResult.getValue("message") != null && dmResult.getValue("message") != "") {
                    util.Msg.alert(app, dmResult.getValue("message"));
                } else {
                    doList("save");
                }
            }
        });
        
    } else if (msCrudType == "UPDATE") {
        util.Submit.send(app, "subModify", function(pbSuccess) {
            if (pbSuccess) {
                var dmResult = app.lookup("dmResult");
                if (dmResult.getValue("message") != null && dmResult.getValue("message") != "") {
                    util.Msg.alert(app, dmResult.getValue("message"));
                } else {
                    doList("save");                    
                }
            }
        });
    }
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    dmSearch.clear();
    util.Control.redraw(app, ["grpSearchContents"]);
    
    var dsList = app.lookup("dsList");
    dsList.clearFilter();
    
    var grdList = app.lookup("grdList");
    if (grdList.getSelectedRowIndex() == -1) {
        var dmMessage = app.lookup("dmMessage");
        dmMessage.clear();
    }
    
    util.Control.redraw(app, ["grpDtl"]);
}

/*
 * "삭제" 버튼(btnUpdate2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdate2Click(e){
    var btnUpdate2 = e.control;
    util.Submit.send(app, "subDelete", function(pbSuccess) {
    	if (pbSuccess) {
    		util.Msg.alert(app, "삭제되었습니다.", null, function(){
				 
				// 화면 구성시 필요한 데이터 조회
				util.Submit.send(app, "subOnload", function(pbSuccess) {
					if (pbSuccess) {
						util.Msg.notify(app, "INF-M001");
					}
				});
				
			 });
    		
    	}
    });
}
