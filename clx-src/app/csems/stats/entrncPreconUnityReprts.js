/************************************************
 * @파일명 : entrncPreconUnityReprts.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2023. 3. 2. 오전 09:43:57
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    var tab1 = app.lookup("tab1");
    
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
            calNopeSum();
            
            tab1.setSelectedTabItem(tab1.getItemByName("tabEtrstdPreconUnityTot"));
            
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 집계 대상자 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doTotList(psStatus) {
    var tab1 = app.lookup("tab1");
    
    //조회 서브미션 호출
    util.Submit.send(app, "subTotList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            tab1.setSelectedTabItem(tab1.getItemByName("tabTotList"));
            
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * dsEtrstdPreconUnityTot의 인원수합계를 dsAplyInstTot에 복사
 */
function calNopeSum() {
    var dsEtrstdPreconUnityTot = app.lookup("dsEtrstdPreconUnityTot");
    var dsAplyInstTot = app.lookup("dsAplyInstTot");
    
    dsAplyInstTot.forEachOfUnfilteredRows(function(row) {
        row.setValue("NOPE_SUM", dsEtrstdPreconUnityTot.findFirstRow("getValue(\"SE\") == '" + row.getValue("SE") + "'").getValue("NOPE_SUM"));
        row.setState(cpr.data.tabledata.RowState.UNCHANGED);
    });
    
    util.Control.redraw(app, "grpData");
}

/**
 * 검색조건(서류심사,면접심사,최종입교,수료)의 선택여부를 배열형태로 리턴
 */
function getSrchCondArr() {
    var grp5 = app.lookup("grp5");
    var grp8 = app.lookup("grp8");
    var grp15 = app.lookup("grp15");
    var grp18 = app.lookup("grp18");
    var arr = [];
    
    [grp5, grp8, grp15, grp18].forEach(function(grp) {
        var tmpArr = [];
        var tmp
        
        grp.getChildren().forEach(function( /* cpr.controls.CheckBox*/ cbx) {
            if (cbx.value)
                tmpArr.push(cbx.value);
        });
        
        tmp = tmpArr.toString()
        if (tmp)
            arr.push(tmp);
    });
    
    return arr;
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
            onBtnResetClick();
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    var dmSearch = app.lookup("dmSearch");
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    var searchArr = getSrchCondArr();
    
    if (searchArr.length < 1) {
        util.Msg.alert(app, "WRN-M003", "검색항목(서류심사,면접심사,최종입교,수료)");
        return false;
    }
    
    doList();
}

/*
 * "대상자 조회" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click( /* cpr.events.CMouseEvent */ e) {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    var searchArr = getSrchCondArr();
    
    if (searchArr.length < 1) {
        util.Msg.alert(app, "WRN-M003", "검색항목(서류심사,면접심사,최종입교,수료)");
        return false;
    } else if (searchArr.length > 1) {
        util.Msg.alert(app, "대상자 조회 시 검색항목(서류심사,면접심사,최종입교,수료)중 한개의 항목만 선택해야 합니다.");
        return false;
    }
    
    doTotList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    var cbgBizYr = app.lookup("cbg1")
    var cbgInst = app.lookup("cbg2");
    var cbgSrvcExcn = app.lookup("cbg3");
    
    util.DataMap.reset(app, "dmSearch");
    
    if (cbgBizYr.getItemByValue(moment().year()))
        cbgBizYr.selectItemByValue(moment().year());
    
    if (cbgInst.getItemCount() == 2)
        cbgInst.selectItem(1);
    else
        cbgInst.selectItem(0);
    
    if (cbgSrvcExcn.getItemCount() == 1) cbgSrvcExcn.selectItem(0);
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 체크 박스 그룹에서 selection-change 이벤트 발생 시 호출.
 * 체크박스 그룹의 아이템을 선택하여 변경한 값이 저장된 후에 발생하는 이벤트.
 */
function onCbg2SelectionChange(e) {
    var cbg2 = e.control;
    var cbg3 = app.lookup("cbg3");
    
    if (cbg2.value) {
        var valueArr = cbg2.value.split(",");
        
        if (valueArr.indexOf("ALL") == valueArr.length - 1) {
            
            for (var idx = 1; idx < cbg2.getItemCount(); idx++) {
                cbg2.removeSelection(idx);
            }
        } else
            cbg2.removeSelectionByValue("ALL");
    }
    
    cbg3.getSelection().forEach(function(item) {
        if (!cbg3.getItemByValue(item.value))
            cbg3.removeSelection(item);
    });
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 체크 박스 그룹에서 selection-change 이벤트 발생 시 호출.
 * 체크박스 그룹의 아이템을 선택하여 변경한 값이 저장된 후에 발생하는 이벤트.
 */
function onCbg1SelectionChange(e) {
    var cbg3 = app.lookup("cbg3");
    
    cbg3.getSelection().forEach(function(item) {
        if (!cbg3.getItemByValue(item.value))
            cbg3.removeSelection(item);
    });
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx1ValueChange(e) {
    var cbx1 = e.control;
    var grp5 = app.lookup("grp5");
    
    if (cbx1.checked) {
        grp5.getChildren().forEach(function( /* cpr.controls.CheckBox */ cbx) {
            if (cbx.id != cbx1.id)
                cbx.checked = false;
        });
    }
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx2ValueChange(e) {
    var cbx = e.control;
    var cbx1 = app.lookup("cbx1");
    
    if (cbx.checked)
        cbx1.checked = false;
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx6ValueChange(e) {
    var cbx6 = e.control;
    var grp8 = app.lookup("grp8");
    
    if (cbx6.checked) {
        grp8.getChildren().forEach(function( /* cpr.controls.CheckBox */ cbx) {
            if (cbx.id != cbx6.id)
                cbx.checked = false;
        });
    }
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx7ValueChange(e) {
    var cbx = e.control;
    var cbx6 = app.lookup("cbx6");
    
    if (cbx.checked)
        cbx6.checked = false;
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx12ValueChange(e) {
    var cbx12 = e.control;
    var grp15 = app.lookup("grp15");
    
    if (cbx12.checked) {
        grp15.getChildren().forEach(function( /* cpr.controls.CheckBox */ cbx) {
            if (cbx.id != cbx12.id)
                cbx.checked = false;
        });
    }
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx13ValueChange(e) {
    var cbx = e.control;
    var cbx12 = app.lookup("cbx12");
    
    if (cbx.checked)
        cbx12.checked = false;
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx19ValueChange(e) {
    var cbx19 = e.control;
    var grp18 = app.lookup("grp18");
    
    if (cbx19.checked) {
        grp18.getChildren().forEach(function( /* cpr.controls.CheckBox */ cbx) {
            if (cbx.id != cbx19.id)
                cbx.checked = false;
        });
    }
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx20ValueChange(e) {
    var cbx = e.control;
    var cbx19 = app.lookup("cbx19");
    
    if (cbx.checked)
        cbx19.checked = false;
}