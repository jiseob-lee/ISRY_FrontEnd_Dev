/************************************************
 * @파일명 : Untitled.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 4. 25. 오전 10:58:13
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : [2022.5.31, Lee.sang.tek]
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var crudType = ""; 
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    crudType = ""; 
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            setDtlCrud("READ");
            
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            app.lookup("txa1").value = app.lookup("dsList").getValue(0, "BBSCTT_CN");
        }
    });
}

/**
 * 데이터 저장
 */
function doSave(psType) {
    var dsList          = app.lookup("dsList");
    var selIdx          = app.lookup("grd1").getSelectedRowIndex(); 
    var vnBbsCn         = util.Control.getValue(app, "txa1");
    var bbscttTypeSeCd  = app.lookup("dmSearchParam").getValue("BBSCTT_TYPE_SE_CD")
    var userNm          = util.Auth.getUserInfo(app, "USER_NM");
    
//    console.log("vnBbsCn = " + vnBbsCn);    
//    console.log("selIdx : ", selIdx);
//    console.log("dsList : ", dsList.getRowDataRanged());
//    console.log("userNm = " + userNm);
    // 삭제
    if (psType == "DELETE") {
        util.DataSet.deleteRow(app, "dsList", selIdx);
    
    // 신규    
    } else if (psType == "CREATE") {
        dsList.clear();     // 데이터셋 초기화
        dsList.addRow();    // 데이터셋 행추가
        
        //데이터셋에 내용 삽입        
        util.DataSet.setValue(app, "dsList", 0, "BBSCTT_CN", vnBbsCn);            
        util.DataSet.setValue(app, "dsList", 0, "BBSCTT_TYPE_SE_CD", bbscttTypeSeCd);
        util.DataSet.setValue(app, "dsList", 0, "WRTR_NM_ENCPT", userNm);
        
    // 수정                    
    }else if (psType == "UPDATE") {
        util.DataSet.setValue(app, "dsList", selIdx, "BBSCTT_CN", vnBbsCn);
    }

    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
    });
    
/*    
    var dsList = app.lookup("dsList");
    var selIdx = app.lookup("grd1").getSelectedRowIndex();
    var vnBbsENo = util.Grid.getCellValue(app, "grd1", "BBSCTT_ESNTAL_NO", selIdx);
    
    if (psType == "DELETE") {
        
    } else {
        if (psType == "CREATE") {
            dsList.clear();
            dsList.addRow(); //데이터셋 행추가
            util.DataSet.setValue(app, "dsList", 0, "BBSCTT_ESNTAL_NO", vnBbsENo);
            
            //데이터셋에 내용 삽입
            var vnBbsCn = util.Control.getValue(app, "txa1");
            console.log("vnBbsCn = " + vnBbsCn);
            util.DataSet.setValue(app, "dsList", 0, "BBSCTT_CN", vnBbsCn);
            
            util.DataSet.setValue(app, "dsList", 0, "BBSCTT_TYPE_SE_CD", app.lookup("dmSearchParam").getValue("BBSCTT_TYPE_SE_CD"));
            
            var userNm = util.Auth.getUserInfo(app, "USER_NM");
            console.log("userNm = " + userNm);
            util.DataSet.setValue(app, "dsList", 0, "WRTR_NM_ENCPT", userNm);
        }
        if (psType == "UPDATE") {
            //            dsList.setRowState(0, cpr.data.tabledata.RowState.UNCHANGED);
            //            dsList.setRowState(0, cpr.data.tabledata.RowState.UPDATED );
            //데이터셋에 게시판번호 삽입
            //            util.DataSet.setValue(app, "dsList", 0, "BBSCTT_ESNTAL_NO", vnBbsENo);
        }
        // 그리드 내 컬럼 유효성 체크
        //        if (!util.validate(app, "grdId")) return false;
        
    }
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
    });
*/ 
    
}

/**
 * CRUD 권한에 따른 화면 구성
 * @param {any} psType
 */
function setDtlCrud(psType){
    if(psType == "READ"){
        util.Control.setReadOnly(app, true, ["txa1"]);                              // 게시글 내용 읽기전용처리
        util.Control.setEnable(app, false, ["btn3", "btn4"]);                       // 저장, 취소 비활성화
        util.Control.setEnable(app, true, ["btn1", "comBtnGrid1", "grd1", "rdb3"]); // 등록, 삭제, 그리드, 조회조건 활성화
        
        // 수정 버튼은 조회된 데이터가 1건 이상 있는 경우만 활성화
        if (app.lookup("dsList").getRowCount() == 0) {
            util.Control.setEnable(app, false, ["btn2"]);   // 수정 비활성화
        }else{
            util.Control.setEnable(app, true, ["btn2"]);    // 수정 활성화
        }                
    }else if(psType == "UPDATE") {
        util.Control.setReadOnly(app, false, ["txa1"]);                                         // 게시글 내용 읽기전용처리
        util.Control.setEnable(app, true, ["btn3", "btn4"]);                                    // 저장, 취소 활성화
        util.Control.setEnable(app, false, ["btn1", "btn2", "comBtnGrid1", "grd1", "rdb3"]);    // 등록, 수정, 삭제, 그리드, 조회조건  비활성화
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
    
    util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    //	// 그리드 데이터 변경사항 체크
    //	if (util.Grid.isModified(app, "grdId", "CRM")) {
    //		return false;
    //	}
    
    // 조회조건 유효성 체크
    //	if(!util.validate(app, "grpSearchCont")) return false;
    
    var value = app.lookup("ipbSrchCndtn2").value;
    var chkValue = app.lookup("rdb1").value;
    //    console.log("입력값::"+value+"//체크박스::"+chkValue);
    
    if (chkValue != null && chkValue != "") {
        if (value.length == 0 && chkValue.length > 0) {
            util.Msg.alert(app, "조건을 확인하세요.");
            app.lookup("rdb1").value = "";
            return false;
        }
        
    } else {
        if (value.length > 0) {
            util.Msg.alert(app, "조건을 확인하세요.");
            app.lookup("ipbSrchCndtn2").value = "";
            return false;
        }
        
    }
    
    // 재조회시 페이지 번호 초기화
    app.lookup("dmPage").setValue("pageNo", 1);
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    //검색조건 데이터맵 리셋
    util.DataMap.reset(app, "dmSearchParam");
    doList();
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
 * "등록" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e) {
    var btn6 = e.control;
    
    var vnBbsCn = util.Control.getValue(app, "txa1");
    console.log("vnBbsCn = " + vnBbsCn);
    if (vnBbsCn == null || vnBbsCn == "") {
        util.Msg.alert(app, "위의 내용을 확인하세요.");
        return false;
    } else {
        //        alert("ddd : "+app.lookup("txa1").value);
    }
    
    doSave("CREATE");
    
}


/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd1CellClick(e) {
    var grd1 = e.control;
    var vcEditer = app.lookup("txa1");
    var selIdx = app.lookup("grd1").getSelectedRowIndex();
    var vsSeltContVal = util.DataSet.getValue(app, "dsList", selIdx, "BBSCTT_CN");
    // 수정시 editor에 데이터 삽입
    // 렌더링 완료 후 동작(에디터 load 이후)
    cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
        util.Control.setValue(app, "txa1", vsSeltContVal);
    });
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb3SelectionChange(e) {
    var rdb3 = e.control;
    doList();
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid1Insert(e) {
    var comBtnGrid1 = e.control;
    
    var vnBbsCn = util.Control.getValue(app, "txa1");
    console.log("vnBbsCn = " + vnBbsCn);
    if (vnBbsCn == null || vnBbsCn == "") {
        util.Msg.alert(app, "위의 내용을 확인하세요.");
        return false;
    } else {
        //        alert("ddd : "+app.lookup("txa1").value);
    }
    
    doSave("CREATE");
    
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid1Delete(e) {
    var comBtnGrid1 = e.control;
    
    var btnDelete = e.control;
    //var selIdx = app.lookup("grd1").getSelectedRowIndex();
    util.Msg.confirm(app, "CRM-M002", null, function() {
        //util.DataSet.deleteRow(app, "dsList", selIdx);
        doSave("DELETE");
    });   
}

/*
 * 사용자 정의 컨트롤에서 save 이벤트 발생 시 호출.
 * 저장 클릭 이벤트
 */
function onComBtnGrid1Save(e) {
    var comBtnGrid1 = e.control;
    
    var selIdx = app.lookup("grd1").getSelectedRowIndex();
    //alert("selIdx : "+selIdx);
    
    var vnBbsCn = util.Control.getValue(app, "txa1");
    console.log("vnBbsCn = " + vnBbsCn);
    util.DataSet.setValue(app, "dsList", selIdx, "BBSCTT_CN", vnBbsCn);
    
    app.lookup("dsList").setRowState(selIdx, cpr.data.tabledata.RowState.UPDATED);
    
    doSave("UPDATE");
}

/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click2(e){
    var btn1 = e.control;
//    var dsList = app.lookup("dsList");
//    dsList.addRow(); //데이터셋 행추가
    app.lookup("txa1").value = "";
    crudType = "CREATE";            
    setDtlCrud("UPDATE");
    
}

/*
 * "수정" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click2(e){
    var btn2 = e.control;
    crudType = "UPDATE";
    setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var btn4 = e.control;
    doList();
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    doSave(crudType);   
}


