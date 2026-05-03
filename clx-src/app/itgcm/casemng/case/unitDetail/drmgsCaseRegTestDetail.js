/************************************************
 * @파일명 : drmgsCaseRegDetail.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 6. 18. 오전 11:45:13
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  -디자인: Kim MyeongHee 2022.6.20
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    util.Control.redraw(app, 'grpData');

}

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onTab1SelectionChange(e){
    util.Control.redraw(app, 'grp19');
    util.Control.redraw(app, 'grp20');
    util.Control.redraw(app, 'grp21');
    util.Control.redraw(app, 'grp22');
}
