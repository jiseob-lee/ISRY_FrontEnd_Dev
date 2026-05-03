/************************************************
 * @파일명 : SiGunGu.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 6. 20. 오후 4:13:37
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.07.28 Cha.Yoon.Hee 디자인 수정]
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){


    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            var dsListSido = app.lookup("dsListSido");
            var dsList = app.lookup("dsList");
            
            var rowDatas = dsList.getRowDataRanged();
            var arrTmp = new Array();
            for (var i = 0; i < rowDatas.length; i++) {
                if (arrTmp.indexOf(rowDatas[i]["ENG_CTPV_NM"]) == -1) {
                    var newRowData = {
                        "CTPV_NM": rowDatas[i]["CTPV_NM"], 
                        "CTPV_SE_CD": rowDatas[i]["CTPV_SE_CD"],
                        "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"]
                    };
                    dsListSido.pushRowData(newRowData);
                    dsListSido.commit();
                    arrTmp.push(rowDatas[i]["ENG_CTPV_NM"]);
                }
            }
        }
    });
    
    
    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue) {
        //console.log("init exists.");
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다.
         */
        //util.Control.redraw(app, paCtlId);
    } else {
        app.lookup("grpFltBtns").visible = false;
    }
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(e){
    var btnReset = e.control;
    
    var cmb1 = app.lookup("cmb1");
    cmb1.value = "";
    
    var ipb5 = app.lookup("ipb5");
    ipb5.value = "";
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    
    util.Submit.send(app, "subList", function(pbSuccess) {
    	if (pbSuccess) {
    				
    	}
    });
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd1CellClick(e){
    var grd1 = e.control;
    
    grd1.clearAllCheck();
    grd1.setCheckRowIndex(e.rowIndex, true);
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    app.close();
}

/*
 * "선택" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var grd1 = app.lookup("grd1");
    var sels = grd1.getCheckRowIndices();
    
    if (sels.length != 1) {
        util.Msg.alert(app, "항목을 선택해주시기 바랍니다.");
        return;
    }
    
    var dsList = app.lookup("dsList");
    
    var row = dsList.getRowData(sels[0]);
    
    var dmReturn = app.lookup("dmReturn");
    dmReturn.build(row);
    //var data = row["SGG_CD"] + "|" + row["CTPV_SE_CD"] + "|" + row["CTPV_NM"] + "|" 
        //+ row["SGG_NM"] + "|" + row["ENG_CTPV_NM"] + "|" + row["ENG_SGG_NM"];
    
    //app.getHost().returnValue = data;
    //app.getHost().returnValue = row;
    app.getHost().returnValue = dmReturn;
    
    app.close();
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트.
 */
function onIpb5Keydown(e){
    var ipb5 = e.control;
    
    if (e.keyCode == 13) {
        util.Submit.send(app, "subList", function() {
        });
    }   
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    var cmb1 = app.lookup("cmb1");
    cmb1.value = "";
    
    var ipb5 = app.lookup("ipb5");
    ipb5.value = "";
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd1RowDblclick(e){
    var grd1 = e.control;
    
    app.lookup("btnSave").click();
}
