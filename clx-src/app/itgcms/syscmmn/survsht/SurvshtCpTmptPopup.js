/************************************************
 * @파일명 : SurvshtCpTmptPopup.js
 * @프로그램명 :  
 * @작성자 : TaesooSong
 * @작성일자: 2022. 6. 22. 오후 2:54:47
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.07.21 Cha.Yoon.Hee 디자인 수정]
 ************************************************/
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var untTaskwkSeCd = "";
var untTaskwk = "";

//=================================================================================
// [Function]
//================================================================================= 
/*
 * 버튼(btnSearch)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSearchClick(e){
    var btnSearch = e.control;
    doList();
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    
    app.lookup("cmbSearch").selectItem(0);
    
    untTaskwkSeCd  = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD");   // 단위업무
    untTaskwk      = util.Auth.getUserInfo(app, "UNT_TASKWK"); // 현재 선택된 단위업무
    
    //untTaskwk = "U07";
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            if( untTaskwk != "U15" ){
                app.lookup("cmbSearch3").readOnly = true;
                app.lookup("dmSearchParam").setValue("UNT_TASKWK_SE_CD", untTaskwk);
            }else{
                app.lookup("dmSearchParam").setValue("UNT_TASKWK_SE_CD", "");
                app.lookup("cmbSearch3").readOnly = false;
            }
            
            
            doList();
        }
    });
}

function doList(psStatus) {
    
    util.DataMap.setValue(app, "dmPage", "pageNo", 1);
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

/*
 * "선택" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    var vaCheckRows = app.lookup("grdList").getCheckRowIndices();
    
    // 영역 생성 시 항목 선택 필수.
    if (vaCheckRows.length == 0) {
        util.Msg.alert(app, "항목을 선택해주세요.");
        return;
    }
    
    var ds1 = app.lookup("ds1");
    ds1.getRow(0);
    
    vaCheckRows.forEach(function(idx){
        var voRowData = app.lookup("grdList").getRow(idx).getRowData();
        ds1.addRow().setValue("QUSTNB_TMPT_MNG_NO", voRowData["QUSTNB_TMPT_MNG_NO"]);
    });
    
    doSave();
}

function doSave(psStatus) {
    
    util.Msg.confirm(app, "선택한 템플릿을 복사 하시겠습니까?\n복사된 설문은 대상자를 지정해 주셔야 합니다.", null, function() {
        util.Submit.send(app, "subSave", function(pbSuccess){
            if(pbSuccess) {
                if(psStatus == "save"){
                    //갱신된 데이터가 조회되었습니다.
                    util.Msg.notify(app, "INF-M005");
                }else{
                    //조회되었습니다.
                    util.Msg.notify(app, "INF-M001");
                }
                app.close();
            }
        });
    });
}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    app.close();
}



/*
 * 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(e){
    var btnReset = e.control;
    
    //app.lookup("cmbSearch").value = "00";
    app.lookup("dmSearchParam").setValue("strSearchKey", "00");
    app.lookup("ipbSearch").value = "";
    
    app.lookup("grpSearch").redraw();
}
