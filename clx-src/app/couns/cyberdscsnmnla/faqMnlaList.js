/************************************************
 * @파일명 : faqMnlaList.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 4. 13. 오후 5:21:38
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek
 * - 수정 : 2022. 6. 3. Cha.Yoon.Hee
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 */
function selectMdiItem(pnItemId) {
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
        
}
exports.selectMdiItem = selectMdiItem;

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad2(e){
    
    util.Submit.send(app, "subOnLoad", function(pbSuccess){
        if(pbSuccess){
            app.lookup("cmbCyberDscsnMnlaMlsfcSeCd").selectItem(1);
            app.lookup("cmbCyberDscsnMnlaSclasSeCd").selectItem(0);
            doList();          
        } 
    });
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbCyberDscsnMnlaMlsfcSeCdSelectionChange(e){
    var cmbCyberDscsnMnlaMlsfcSeCd = e.control;
    
    app.lookup("cmbCyberDscsnMnlaSclasSeCd").putValue("")
    app.lookup("cmbCyberDscsnMnlaSclasSeCd").selectItem(0);
}


/**
 * 게시글 상세 화면 데이터 전달 및 화면 구성정보 전달
 ** @param {"CREATE" | "READ"} pbType 게시글 상세 조회 타입
 */
function setDtlData(psType) {
        
        if(psType=="CREATE"){
            
            var initValue = {
                type : psType
            }
        }else{
            var initValue = {
                index : app.lookup("grdList").getSelectedRow().getValue("MNLA_NO"),
                type : psType
            }            
        }
        
        util.Dialog.open(app, "app/couns/cyberdscsnmnla/faqMnlaDetail", "홈페이지 관리", 940, 760, function(pbSuccess){
            if(pbSuccess){
                doList();
            }
        },initValue);                
 
}

/*
 * "등록" 버튼(insertbtn)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onInsertbtnClick(e){
    var insertbtn = e.control;
    setDtlData("CREATE");
    
}

/*
 * 그리드에서 dblclick 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 더블 클릭할 때 발생하는 이벤트.
function onGrdListDblclick(e){
    var grdList = e.control;
    setDtlData("READ");
    console.log(app.lookup("grdList").getSelectedRow().getValue("MNLA_NO"));
}
 */

/*
 * 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var btn4 = e.control;
    setDtlData("READ");
}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subSeachList", function(pbSuccess){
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
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    util.Submit.send(app, "subSeachList", function(pbSuccess){
        
    });
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(e){
    var btnReset = e.control;
    
    app.lookup("dmPage").setValue("pageNo", 1);
    app.lookup("cmbCyberDscsnMnlaMlsfcSeCd").selectItem(1);
    app.lookup("cmbCyberDscsnMnlaSclasSeCd").selectItem(0);
    doList();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    setDtlData("READ");
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndexPagechange(e){
    var comPageIndex = e.control;
    
    doList();
}
